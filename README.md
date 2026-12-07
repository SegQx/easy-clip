# Easy Clip

Easy Clip cuts as many clips as you want from one long video. Each clip has its own in point, out point, and name, and it can be any length — from a fraction of a second to the whole file. The app runs on your computer: a small Python server opens the interface in your browser, and ffmpeg does the cutting. Nothing is uploaded.

The interface is available in English, Türkçe, and Español. The choice is remembered in the browser. On a first visit, Easy Clip follows the browser language when it is English, Turkish, or Spanish, and otherwise starts in Turkish.

## Run it

### Windows application

Download `EasyClip.exe` from this repository's Releases page and double-click it. A console window starts the local server and opens your browser. ffmpeg is not inside the exe; install it separately.

Build the exe yourself from this folder:

```powershell
powershell -ExecutionPolicy Bypass -File build-windows.ps1
```

The script installs PyInstaller into the current Python and writes `dist\EasyClip.exe`. `dist/` and `build/` are not part of the git history.

### Windows without the exe

Double-click `run.bat`, or in this folder:

```bat
python app.py
```

If `python` is not on your PATH:

```bat
py -3 app.py
```

### macOS

```bash
brew install ffmpeg
python3 app.py
```

The same `app.py` and `static/` files run on macOS. The `.exe` build is Windows-only. If the file dialog does not appear, use the python.org installer or `brew install python-tk`. You can always paste a path by hand.

## ffmpeg

ffmpeg and ffprobe must be on your PATH. They are not bundled.

Windows:

```bat
winget install Gyan.FFmpeg
```

Chocolatey: `choco install ffmpeg`

macOS:

```bash
brew install ffmpeg
```

Quit Easy Clip and open it again after installing. If ffmpeg is missing, the app explains how to install it in the language you selected.

## Preview

The browser asks for the file in byte ranges, so a long video is not copied into memory. Chrome and Edge usually play H.264 MP4, M4V, many MOV files, and WebM. MKV, AVI, and HEVC often preview poorly. Export still uses ffmpeg, so you can type the in and out times and cut those files anyway.

If the index is stored at the end of a large MP4, Easy Clip serves a seekable view (the index is moved ahead of the picture data in the response only; the file on disk is not rewritten). Cuts are re-encoded so the times stay accurate.

## How a cut is made

Each clip is re-encoded to H.264 (CRF 18, `veryfast`, `+faststart`) and AAC when the source has audio. Re-encoding is what keeps the in and out times accurate instead of snapping to a nearby keyframe. Output names look like `01_scene_00-01-02.250_00-01-08.000.mp4`.

## Shortcuts

Keys go to the text field when one is focused. The playhead time is separate from the in and out marks: typing a time there seeks the video; I and O only mark a clip.

| Key | Action |
| --- | --- |
| `I` | Set the in point at the playhead |
| `O` | Set the out point at the playhead |
| Space | Play / pause |
| Enter | Add the clip |
| Arrow keys | Move one frame while the timeline is focused |

## Türkçe

Easy Clip, uzun bir videodan istediğiniz kadar klip çıkarır. Her klibin süresi bir saliseden videonun tamamına kadar olabilir. Uygulama bu bilgisayarda çalışır; tarayıcı arayüzü açılır, kesimi ffmpeg yapar.

Çalıştırmak için Windows'ta `EasyClip.exe` veya `run.bat` dosyasına çift tıklayın, ya da `python app.py` yazın. macOS'ta `brew install ffmpeg` ardından `python3 app.py`. Arayüz dili English, Türkçe veya Español olabilir ve seçim hatırlanır.

## Español

Easy Clip saca tantos clips como quieras de un solo video largo. Cada clip puede durar desde una fracción de segundo hasta el archivo entero. La aplicación corre en tu equipo: el navegador muestra la interfaz y ffmpeg hace el corte.

En Windows, haz doble clic en `EasyClip.exe` o en `run.bat`, o ejecuta `python app.py`. En macOS: `brew install ffmpeg` y luego `python3 app.py`. La interfaz está en English, Türkçe y Español, y recuerda la elección.
