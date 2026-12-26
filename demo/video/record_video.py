"""index.html 을 영상(walkthrough.mp4)으로 녹화하고 video.m4a 를 넣는다. Playwright(Chromium), numpy, ffmpeg 가 필요하다.

    python3 demo/video/record_video.py           # 소리와 화면을 모두 만든다
    python3 demo/video/record_video.py --audio   # 이미 있는 walkthrough.mp4 의 소리만 바꾼다

demo/evaluation/record_evaluation.py 도 이 코드로 녹화한다.
실시간으로 찍지 않고 프레임마다 시각을 지정해 그리므로 끊김이 없다. 구간을 나눠 동시에 녹화한 뒤 이어 붙인다.
"""

import base64
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
PAGE = (HERE / "index.html").as_uri() + "#still"
FPS, WORKERS, BATCH = 30, 5, 15
GRAB = """([first, count, fps]) => Array.from({length: count}, (_, i) => {
  video.render((first + i) / fps);
  return document.getElementById('c').toDataURL('image/jpeg', 0.95).split(',')[1];
})"""


def open_page(playwright, url):
    page = playwright.chromium.launch().new_page()
    page.goto(url)
    page.evaluate("video.ready")
    if not page.evaluate("[...document.fonts].some(f => f.status === 'loaded')"):
        raise RuntimeError("글꼴을 불러오지 못했습니다. 인터넷 연결을 확인하세요.")
    return page


def record(job):
    url, first, last, path = job
    encoder = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-r", str(FPS), "-i", "-",
         "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709",
         "-color_primaries", "bt709", "-color_trc", "bt709", "-c:v", "libx264", "-preset", "fast", "-crf", "19",
         "-threads", "2", path], stdin=subprocess.PIPE)
    with sync_playwright() as playwright:
        page = open_page(playwright, url)
        for start in range(first, last, BATCH):
            for frame in page.evaluate(GRAB, [start, min(BATCH, last - start), FPS]):
                encoder.stdin.write(base64.b64decode(frame))
        page.context.browser.close()
    encoder.stdin.close()
    if encoder.wait() != 0:
        raise RuntimeError("ffmpeg 인코딩에 실패했습니다: " + path)
    return path


def record_picture(folder, url):
    """구간을 나눠 녹화하고 소리 없는 영상 하나로 이어 붙인다."""
    with sync_playwright() as playwright:
        page = open_page(playwright, url)
        total = round(page.evaluate("video.duration") * FPS)
        page.context.browser.close()
    edges = [total * i // WORKERS for i in range(WORKERS + 1)]
    jobs = [(url, a, b, str(folder / "{}.mp4".format(i))) for i, (a, b) in enumerate(zip(edges, edges[1:]))]
    with ProcessPoolExecutor(WORKERS) as pool:
        parts = list(pool.map(record, jobs))
    listing, picture = folder / "list.txt", folder / "picture.mp4"
    listing.write_text("".join("file '{}'\n".format(part) for part in parts), encoding="utf-8")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(listing),
                    "-c", "copy", str(picture)], check=True)
    return picture


def produce(url, audio, target):
    """url 의 화면을 녹화하고 audio 를 넣어 target 에 저장한다. --audio 를 붙이면 target 의 화면을 그대로 쓴다."""
    with tempfile.TemporaryDirectory() as name:
        folder = Path(name)
        picture = target if "--audio" in sys.argv[1:] else record_picture(folder, url)
        result = folder / "result.mp4"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(picture), "-i", str(audio), "-map", "0:v",
                        "-map", "1:a", "-c", "copy", "-movflags", "+faststart", str(result)], check=True)
        shutil.move(result, target)
    print("{} ({:,} bytes)".format(target, target.stat().st_size))


if __name__ == "__main__":
    import sound
    sound.main()  # 대본이 어긋나면 오래 걸리는 녹화보다 먼저 알 수 있게 소리부터 만든다
    produce(PAGE, sound.OUTPUT, HERE / "walkthrough.mp4")
