"""시연 자료가 실제 스크립트, 평가항목 문서와 어긋나지 않는지 확인한다."""

import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(ROOT / "demo" / name) for name in ("sim", "sound", "player", "video", "evaluation")]

import fnmatch  # noqa: E402
import html  # noqa: E402
import importlib.util  # noqa: E402
import json  # noqa: E402
import re  # noqa: E402

import build_evaluation  # noqa: E402
import build_video  # noqa: E402
import build_player  # noqa: E402
import content  # noqa: E402
import fakebin  # noqa: E402
from run import simulate  # noqa: E402


class SimulationTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.sim = simulate()

    def test_create_builds_required_network(self):
        state = self.sim["create"]["calls"][-1]["state"]
        for key in ("vpc", "subnet", "autoip", "attached", "route", "assoc", "sg", "ec2"):
            self.assertTrue(state[key], key)

    def test_only_web_is_open_to_everyone(self):
        rules = self.sim["create"]["calls"][-1]["state"]["rules"]
        self.assertEqual(rules, [[80, "0.0.0.0/0"], [22, fakebin.MY_IP + "/32"]])

    def test_destroy_returns_to_empty_state(self):
        self.assertEqual(self.sim["destroy"]["calls"][-1]["state"], self.sim["empty"])

    def test_verify_and_leftover_scripts_pass(self):
        self.assertIn("result : PASS (200 + 'OK')", self.sim["verify"]["out"])
        self.assertIn("RESULT: CLEAN", self.sim["leftovers"]["out"])

    def test_fake_aws_rejects_wrong_delete_order(self):
        """VPC 안에 리소스가 남아 있으면 실제 AWS처럼 삭제를 거부한다."""
        full = self.sim["create"]["calls"][-1]["state"]
        for verb in ("delete-vpc", "delete-subnet", "delete-security-group", "detach-internet-gateway"):
            with self.subTest(verb), self.assertRaisesRegex(fakebin.AwsError, "DependencyViolation"):
                fakebin.mutate(verb, [], full)

    def test_simulation_leaves_no_file_in_repository(self):
        self.assertEqual(list((ROOT / "docs" / "screenshots").glob("verify-demo*")), [])
        self.assertFalse((ROOT / ".b3-1-state.env").exists() and "demo" in (ROOT / ".b3-1-state.env").read_text())


class PlayerTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.chapters = [c for p in build_player.build() for c in p["chapters"]]

    def test_every_evaluation_question_has_a_chapter(self):
        self.assertEqual([c["id"] for c in self.chapters], list(build_player.read_questions()))
        self.assertEqual(len(self.chapters), 17)

    def test_every_output_is_labelled_as_not_real(self):
        for chapter in self.chapters:
            for step in chapter["steps"]:
                if step["out"] and not step["cmd"].endswith("user-data.sh"):
                    self.assertIn(step.get("src"), ("모의", "예상"), step["cap"])

    def test_evidence_names_follow_the_guide(self):
        guide = (ROOT / "docs" / "guide" / "00-수행-가이드.md").read_text(encoding="utf-8")
        for name in {shot for c in self.chapters for shot in c["shots"]}:
            self.assertIn(name, guide)


class EvaluationTest(unittest.TestCase):
    """평가 답변 영상이 평가항목 문서를 빠짐없이, 원문 그대로 담는지 확인한다."""

    @classmethod
    def setUpClass(cls):
        cls.scenes = content.scenes()
        cls.items = [s for s in cls.scenes if s["question"]]

    def test_every_question_is_shown_word_for_word(self):
        source = html.unescape((ROOT / "B3-1 평가항목.md").read_text(encoding="utf-8"))
        bullets = [line[2:].strip() for line in source.splitlines() if line.startswith("- ")]
        self.assertEqual([s["question"] for s in self.items], bullets)
        self.assertEqual(len(bullets), 17)

    def test_every_answer_has_a_scene_and_real_basis(self):
        code = "".join((ROOT / "demo/evaluation" / name).read_text(encoding="utf-8") for name in ("part1.js", "part2.js"))
        for scene in self.items:
            self.assertIn("BODY['{}']=".format(scene["id"]), code)
            self.assertTrue(scene["basis"], scene["id"])
            for path in scene["basis"]:
                self.assertTrue((ROOT / path).is_file(), path)

    def test_speech_never_overlaps_and_ends_within_the_scene(self):
        clips = content.load_clips()
        for scene in self.scenes:
            ends = [at + clips[name]["seconds"] for at, name in scene["voice"]]
            starts = [at for at, _ in scene["voice"][1:]] + [scene["dur"]]
            self.assertTrue(all(end < start for end, start in zip(ends, starts)), scene["id"])
            self.assertTrue(all((content.VOICE_DIR / clips[name]["file"]).is_file() for _, name in scene["voice"]))

    def test_policy_facts_in_the_video_match_the_policy(self):
        """영상이 정책에 대해 말하는 내용이 정책 파일과 어긋나면 실패한다."""
        policy = json.loads((ROOT / content.POLICY).read_text(encoding="utf-8"))["Statement"]

        def matching(effect, action):
            actions = [(s, [s["Action"]] if isinstance(s["Action"], str) else s["Action"]) for s in policy if s["Effect"] == effect]
            return [s for s, names in actions if any(fnmatch.fnmatchcase(action, name) for name in names)]

        page = build_evaluation.OUTPUT.read_text(encoding="utf-8")
        # 4-3, 4-4: ELB와 NAT는 조건 없이 거부되고, RDS 조회도 거부된다
        self.assertIn("elasticloadbalancing:* 거부, ec2:CreateNatGateway 거부", page)
        self.assertIn("ELB와 RDS는 0건으로 셈", page)
        for action in ("elasticloadbalancing:DescribeLoadBalancers", "ec2:CreateNatGateway", "rds:DescribeDBInstances"):
            self.assertTrue(any("Condition" not in s for s in matching("Deny", action)), action)
        # 4-2: 정책에 없는 작업을 예로 들고, 해독 명령은 쓸 수 있다
        self.assertIn('"ec2:CreateSnapshot"', page)
        self.assertFalse(matching("Allow", "ec2:CreateSnapshot"))
        self.assertTrue(matching("Allow", "sts:DecodeAuthorizationMessage"))
        # 3-2: EC2 권한은 모두 서울 리전으로 묶이고, 새 서버는 micro만 만든다
        self.assertIn("['서울 리전만','EC2와 네트워크만','새 서버는 micro만']", page)
        for action in ("ec2:DescribeInstances", "ec2:CreateVpc", "ec2:RunInstances"):
            for statement in matching("Allow", action):
                self.assertEqual(statement["Condition"]["StringEquals"]["aws:RequestedRegion"], "ap-northeast-2")
        sizes = [s["Condition"]["StringNotEquals"]["ec2:InstanceType"] for s in matching("Deny", "ec2:RunInstances")]
        self.assertEqual(sizes, [["t2.micro", "t3.micro"]])


def load(name, path):
    """video 와 player 에 이름이 같은 narration.py 가 있어 경로로 읽는다."""
    spec = importlib.util.spec_from_file_location(name, ROOT / "demo" / path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class PlayerSoundTest(unittest.TestCase):
    def test_every_step_has_one_narration(self):
        script = build_player.narration.SCRIPT
        self.assertEqual({c["id"]: len(c["steps"]) for p in build_player.build() for c in p["chapters"]},
                         {chapter: len(texts) for chapter, texts in script.items()})

    def test_sound_files_exist(self):
        code = (ROOT / "demo/player/sound.js").read_text(encoding="utf-8") + (ROOT / "demo/player/template.html").read_text(encoding="utf-8")
        names = set(re.findall(r"'(question|step|flow|ok|error|drop|music)'", code))
        self.assertEqual(len(names), 7)
        files = [name + ".m4a" for name in names] + ["voice/" + c["file"] for c in build_player.narration.clips().values()]
        for name in files:
            self.assertGreater((ROOT / "demo/player/sound" / name).stat().st_size, 1000, name)


class VideoSoundTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.narration = load("video_narration", "video/narration.py")
        code = (ROOT / "demo/video/scenes.js").read_text(encoding="utf-8").split("const LIST=[")[1]
        cls.scenes = {name: float(length) for name, length in re.findall(r"name:'([^']+)'.*?\bdur:([\d.]+)", code)}

    def starts(self):
        names = list(self.scenes)
        return {name: sum(self.scenes[n] for n in names[:i]) for i, name in enumerate(names)}

    def test_narration_does_not_overlap(self):
        self.assertEqual(len(self.narration.timeline(self.starts())), len(self.narration.SCRIPT))

    def test_overlapping_narration_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "겹칩니다"):
            self.narration.timeline(dict.fromkeys(self.scenes, 0.0))

    def test_every_scene_speaks_within_its_length(self):
        self.assertEqual(list(self.scenes), list(dict.fromkeys(scene for scene, _, _ in self.narration.SCRIPT)))
        for (scene, at, text), clip in zip(self.narration.SCRIPT, self.narration.voice.load(self.narration.VOICE_DIR)):
            self.assertLessEqual(at + clip["seconds"], self.scenes[scene], text)
            self.assertTrue((self.narration.VOICE_DIR / clip["file"]).exists())


@unittest.skipIf(importlib.util.find_spec("numpy") is None, "numpy 가 없으면 소리 합성은 확인하지 않는다")
class SynthTest(unittest.TestCase):
    def test_every_cue_makes_finite_sound(self):
        import numpy as np
        import synth
        cues = (ROOT / "demo/video/cues.js").read_text(encoding="utf-8")
        for kind in set(re.findall(r"'([a-z]+)'", cues)):
            wave = synth.make_effect(kind, 3, np.random.default_rng(1))
            self.assertTrue(np.isfinite(wave).all() and 0.05 < np.abs(wave).max() < 1.5, kind)

    def test_music_is_lowered_while_speaking(self):
        import synth
        gain = synth.duck([(1.0, 2.0)], 4 * synth.RATE, 0.4)
        self.assertAlmostEqual(gain[int(1.5 * synth.RATE)], 0.4)
        self.assertEqual((gain[0], gain[-1]), (1.0, 1.0))


class GeneratedFileTest(unittest.TestCase):
    def test_player_is_up_to_date(self):
        self.assertTrue(build_player.OUTPUT.read_text(encoding="utf-8") == build_player.render(), "build_player.py를 다시 실행하세요")

    def test_video_is_up_to_date(self):
        self.assertTrue(build_video.OUTPUT.read_text(encoding="utf-8") == build_video.render(), "build_video.py를 다시 실행하세요")

    def test_evaluation_is_up_to_date(self):
        self.assertTrue(build_evaluation.OUTPUT.read_text(encoding="utf-8") == build_evaluation.render(), "build_evaluation.py를 다시 실행하세요")

    def test_pages_link_to_each_other_and_the_repository(self):
        pages = (build_player.OUTPUT, build_video.OUTPUT, build_evaluation.OUTPUT)
        for page in pages:
            text = page.read_text(encoding="utf-8")
            self.assertIn('href="https://github.com/newids/codyssey-b3-1"', text)
            for other in pages:
                if other != page:
                    self.assertIn('href="../{}/index.html"'.format(other.parent.name), text)


if __name__ == "__main__":
    unittest.main()
