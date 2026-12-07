# -*- mode: python ; coding: utf-8 -*-
# Windows console build. Static files are bundled; ffmpeg stays on PATH.
# This Python install keeps Tcl inside a zip, so the spec copies it out first.

import shutil
import tkinter
from pathlib import Path

spec_dir = Path(SPECPATH)
bundle = spec_dir / ".tcl-bundle"
if bundle.exists():
    shutil.rmtree(bundle)
(bundle / "tcl").mkdir(parents=True)
(bundle / "tk").mkdir(parents=True)

_tk = tkinter.Tk()
_tk.withdraw()
_tk.eval(
    r"""
proc easyclip_copytree {src dest} {
  file mkdir $dest
  foreach f [glob -nocomplain -directory $src *] {
    set name [file tail $f]
    set target [file join $dest $name]
    if {[file isdirectory $f]} {
      easyclip_copytree $f $target
    } else {
      file copy -force $f $target
    }
  }
}
"""
)
_tcl_src = _tk.eval("set tcl_library")
_tk_src = _tk.eval("set tk_library")
_tk.eval("easyclip_copytree {%s} {%s}" % (_tcl_src, (bundle / "tcl").as_posix()))
_tk.eval("easyclip_copytree {%s} {%s}" % (_tk_src, (bundle / "tk").as_posix()))
_tk.destroy()

a = Analysis(
    ["app.py"],
    pathex=[],
    binaries=[],
    datas=[
        ("static", "static"),
        (str(bundle / "tcl"), "_tcl_data"),
        (str(bundle / "tk"), "_tk_data"),
    ],
    hiddenimports=["tkinter", "tkinter.filedialog"],
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[],
    noarchive=False,
)
pyz = PYZ(a.pure)
exe = EXE(
    pyz,
    a.scripts,
    a.binaries,
    a.datas,
    [],
    name="EasyClip",
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=False,
    console=True,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
)
