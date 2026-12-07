const $ = (id) => document.getElementById(id);

const LOCALES = { en: "en-US", tr: "tr-TR", es: "es-ES" };

const STRINGS = {
  en: {
    app_name: "Easy Clip",
    tagline: "Clips from a long video",
    open_video: "Open video",
    checking_ffmpeg: "Checking ffmpeg",
    ffmpeg_ready: "ffmpeg ready",
    ffmpeg_missing: "ffmpeg missing",
    video_label: "Video",
    path_placeholder: "Full file path — paste it or press Browse",
    browse: "Browse",
    open: "Open",
    ffmpeg_banner_title: "ffmpeg is not installed.",
    ffmpeg_banner_body: "ffmpeg is required to cut clips. After installing it, quit Easy Clip and open it again.",
    retry: "Try again",
    empty_title: "Choose a video",
    empty_body: "Open a long recording, mark as many pieces as you want, and export them into one folder. A clip can be a fraction of a second or the whole video.",
    meta_placeholder: "Duration, size, and frame rate appear here after you open a video.",
    play: "Play",
    pause: "Pause",
    playhead_time: "Playhead time",
    volume: "Volume",
    volume_level: "Volume level",
    timeline: "Timeline",
    handle_in: "In point",
    handle_out: "Out point",
    in_label: "In",
    out_label: "Out",
    in_time: "In time",
    out_time: "Out time",
    set_in_title: "Set the in point at the playhead (I)",
    set_out_title: "Set the out point at the playhead (O)",
    to_start: "Start",
    to_end: "End",
    selected_range: "selected range",
    clip_name_label: "Clip name",
    optional: "optional",
    clip_name_placeholder: "For example, scene 1",
    add_clip: "Add clip",
    keys_help: "I sets in · O sets out · Space plays · Enter adds a clip · arrow keys on the timeline move one frame",
    clips_heading: "Clips",
    select_all: "Select all",
    select_none: "Clear selection",
    empty_clips: "No clips yet. Mark an in and out point, then press Add clip. Add as many as you want; each one becomes its own file.",
    output_label: "Output folder",
    output_placeholder: "Folder where the clips will be written",
    export_selected: "Export selected",
    export_all: "Export all",
    preparing: "Preparing…",
    cancel: "Cancel",
    language: "Language",
    invalid_range: "Invalid range",
    default_clip: "Clip {n}",
    copy_suffix: "copy",
    clip_added: "{name} added.",
    opened_file: "Opened {name}.",
    preview_unlikely: "Preview may not play this file ({codec}, {container}). Cutting and export still work.",
    preview_failed: "The browser could not play this video. MKV, AVI, and some codecs (such as HEVC) often fail in preview. Type the times and export anyway; ffmpeg does the cut.",
    play_failed: "The browser could not start playback. You can still type a time.",
    preview_blocked: "Preview cannot play. Type the time; export is unaffected.",
    dialog_video: "A file window opened. If you do not see it, check the taskbar.",
    dialog_folder: "A folder window opened. If you do not see it, check the taskbar.",
    need_path: "Type a video path or press Browse.",
    server_unreachable: "Can't reach the server.",
    request_failed: "The request failed.",
    open_video_first: "Open a video first.",
    need_output_dir: "Choose an output folder first.",
    no_clips_to_export: "There is nothing to export. Mark a range and add a clip first.",
    export_finished: "Export finished.",
    ffmpeg_found: "ffmpeg was found.",
    ffmpeg_still_missing: "Still not found. If you installed it in a new terminal, quit Easy Clip and open it again.",
    boot_file: "Don't open this page as a file. Double-click EasyClip.exe or run.bat, or run python app.py.",
    boot_server: "Can't reach the server. Start Easy Clip with EasyClip.exe, run.bat, or python app.py.",
    meta_audio_yes: "audio",
    meta_audio_no: "no audio",
    dur_seconds: "{n} s",
    dur_hms: "{h} h {m} m {s} s",
    dur_ms: "{m} m {s} s",
    drag_title: "Drag to reorder",
    select_clip: "Select clip",
    clip_name: "Clip name",
    clip_start: "Clip start",
    clip_end: "Clip end",
    move_up: "Up",
    move_down: "Down",
    duplicate: "Duplicate",
    delete: "Delete",
    export_one: "Export this clip",
    export_this: "Export",
    ffmpeg_alt_windows: "Alternative: choco install ffmpeg  ·  macOS: brew install ffmpeg",
    ffmpeg_alt_other: "macOS: brew install ffmpeg",
    ffmpeg_linux: "Install ffmpeg with your package manager (for example sudo apt install ffmpeg).",
    time_empty: "The time is empty.",
    time_unreadable: "Could not read the time.",
    time_negative: "Time cannot be negative.",
    time_format: "Use hours:minutes:seconds.milliseconds.",
    time_minutes: "Minutes and seconds must be under 60.",
    time_invalid: "Invalid time.",
    clip_negative_in: "The in point cannot be negative.",
    clip_end_before_start: "The out point must be after the in point.",
    clip_outside: "The out point is past the end of the video.",
    clip_empty_range: "That range is empty.",
    clip_at: "Clip {position}: {reason}",
    empty_path: "The path is empty.",
    invalid_path: "The path is invalid.",
    path_not_absolute: "A full file path is required.",
    path_resolve_failed: "Could not resolve the path. {detail}",
    unsupported_extension: "That extension is not supported. Use mp4, mov, mkv, webm, avi, or m4v.",
    file_not_found: "File not found.",
    output_not_dir: "The output path is not a folder.",
    output_parent_missing: "The output folder was not found.",
    output_mkdir_failed: "Could not create the output folder. {detail}",
    duration_unreadable: "Could not read the video duration.",
    ffprobe_timeout: "Reading the video timed out.",
    ffprobe_failed: "Could not run ffprobe. {detail}",
    video_unreadable_detail: "Could not read the video. It may be damaged. {detail}",
    video_unreadable: "Could not read the video.",
    probe_unreadable: "Could not read the video information.",
    no_video_stream: "This file has no video stream.",
    export_busy: "A new video cannot be opened while an export is running.",
    video_missing: "The video file was not found.",
    no_clips: "There are no clips to export.",
    too_many_clips: "At most 1000 clips can be exported.",
    clips_invalid: "The clip list is invalid.",
    output_escapes: "The output path escapes the folder.",
    unique_name_failed: "Could not create a unique file name.",
    disk_full: "There is not enough disk space.",
    permission_denied: "Permission denied while writing the file.",
    output_write_failed: "Could not write the output file. {detail}",
    codec_unreadable: "This video's codec could not be decoded.",
    ffmpeg_failed: "ffmpeg could not finish the export. {detail}",
    ffmpeg_failed_generic: "ffmpeg could not finish the export.",
    duration_mismatch: "Clip length does not match (wanted {expected} s, file is {actual} s).",
    export_cancelled: "Export was cancelled.",
    unexpected: "Something unexpected went wrong.",
    dialog_timeout: "The file window timed out. You can type the path instead.",
    dialog_failed: "The file window could not open. You can paste the path. {detail}",
    request_unreadable: "Could not read the request.",
    request_too_large: "The request is too large.",
    bad_dialog: "That window type is invalid.",
    not_found: "Address not found.",
    page_not_found: "Page not found.",
    media_forbidden: "The video request was rejected.",
    no_open_video: "No video is open.",
    tool_missing: "{name} was not found. Install ffmpeg and start Easy Clip again.",
    output_dir_required: "An output folder is required.",
    exporting_clip: "Exporting clip {index}/{total}",
    clip_progress: "Clip {index}/{total} · {percent}%",
    retrying_clip: "Retrying clip {index}/{total}",
    accurate_cut: "Recutting clip {index}/{total} precisely",
    export_done: "{count} clips exported.",
    export_partial: "{done} clips were written, then export stopped. {reason}",
    exporting: "Exporting…",
  },
  tr: {
    app_name: "Easy Clip",
    tagline: "Uzun videodan klipler",
    open_video: "Videoyu aç",
    checking_ffmpeg: "ffmpeg denetleniyor",
    ffmpeg_ready: "ffmpeg hazır",
    ffmpeg_missing: "ffmpeg yok",
    video_label: "Video",
    path_placeholder: "Tam dosya yolu — yapıştırın veya Gözat'a basın",
    browse: "Gözat",
    open: "Aç",
    ffmpeg_banner_title: "ffmpeg kurulu değil.",
    ffmpeg_banner_body: "Klipleri kesmek için ffmpeg gerekli. Kurduktan sonra Easy Clip'i kapatıp yeniden açın.",
    retry: "Yeniden dene",
    empty_title: "Bir video seçin",
    empty_body: "Uzun bir kaydı açın, içinden istediğiniz parçaları klip olarak toplayın ve hepsini bir klasöre aktarın. Aralık bir saliseden tüm videoya kadar olabilir.",
    meta_placeholder: "Video açılınca süre, boyut ve kare hızı burada görünür.",
    play: "Oynat",
    pause: "Duraklat",
    playhead_time: "Oynatma zamanı",
    volume: "Ses",
    volume_level: "Ses düzeyi",
    timeline: "Zaman çizelgesi",
    handle_in: "Giriş noktası",
    handle_out: "Çıkış noktası",
    in_label: "Giriş",
    out_label: "Çıkış",
    in_time: "Giriş zamanı",
    out_time: "Çıkış zamanı",
    set_in_title: "Oynatma kafasını giriş yap (I)",
    set_out_title: "Oynatma kafasını çıkış yap (O)",
    to_start: "Başa",
    to_end: "Sona",
    selected_range: "seçili aralık",
    clip_name_label: "Klip adı",
    optional: "isteğe bağlı",
    clip_name_placeholder: "Örneğin sahne 1",
    add_clip: "Klibi ekle",
    keys_help: "I giriş · O çıkış · Boşluk oynat · Enter klip ekle · zaman çizelgesinde ok tuşları bir kare",
    clips_heading: "Klipler",
    select_all: "Tümünü seç",
    select_none: "Seçimi kaldır",
    empty_clips: "Henüz klip yok. Oynatıcıda girişi ve çıkışı işaretleyin, sonra Klibi ekle'ye basın. İstediğiniz kadar klip ekleyebilirsiniz; her biri kendi uzunluğunda ayrı dosya olur.",
    output_label: "Çıktı klasörü",
    output_placeholder: "Kliplerin yazılacağı klasör",
    export_selected: "Seçilenleri aktar",
    export_all: "Tümünü aktar",
    preparing: "Hazırlanıyor…",
    cancel: "İptal",
    language: "Dil",
    invalid_range: "Geçersiz aralık",
    default_clip: "Klip {n}",
    copy_suffix: "kopya",
    clip_added: "{name} eklendi.",
    opened_file: "{name} açıldı.",
    preview_unlikely: "Önizleme bu dosyada oynatılamayabilir ({codec}, {container}). Kesim ve dışa aktarma yine çalışır.",
    preview_failed: "Tarayıcı bu videoyu oynatamadı. MKV, AVI ve bazı kodekler (HEVC gibi) önizlemede açılmayabilir. Zamanları elle girip dışa aktarabilirsiniz; kesim ffmpeg ile yapılır.",
    play_failed: "Tarayıcı oynatmayı başlatamadı. Zamanı elle girebilirsiniz.",
    preview_blocked: "Önizleme oynatılamıyor. Zamanı elle girin; dışa aktarma bundan etkilenmez.",
    dialog_video: "Dosya penceresi açıldı. Görünmüyorsa görev çubuğuna bakın.",
    dialog_folder: "Klasör penceresi açıldı. Görünmüyorsa görev çubuğuna bakın.",
    need_path: "Önce bir video yolu yazın veya Gözat'a basın.",
    server_unreachable: "Sunucuya bağlanılamadı.",
    request_failed: "İstek başarısız.",
    open_video_first: "Önce bir video açın.",
    need_output_dir: "Önce bir çıktı klasörü seçin.",
    no_clips_to_export: "Dışa aktarılacak klip yok. Önce aralık işaretleyip klip ekleyin.",
    export_finished: "Dışa aktarma bitti.",
    ffmpeg_found: "ffmpeg bulundu.",
    ffmpeg_still_missing: "Hâlâ bulunamadı. Kurulum yeni bir terminalde yapıldıysa Easy Clip'i kapatıp yeniden açın.",
    boot_file: "Bu sayfayı dosyadan açmayın. EasyClip.exe veya run.bat dosyasına çift tıklayın ya da python app.py çalıştırın.",
    boot_server: "Sunucuya bağlanılamadı. Easy Clip'i EasyClip.exe, run.bat veya python app.py ile açın.",
    meta_audio_yes: "ses var",
    meta_audio_no: "ses yok",
    dur_seconds: "{n} sn",
    dur_hms: "{h} sa {m} dk {s} sn",
    dur_ms: "{m} dk {s} sn",
    drag_title: "Sürükleyerek sırala",
    select_clip: "Klibi seç",
    clip_name: "Klip adı",
    clip_start: "Klip başlangıcı",
    clip_end: "Klip bitişi",
    move_up: "Yukarı",
    move_down: "Aşağı",
    duplicate: "Çoğalt",
    delete: "Sil",
    export_one: "Bu klipi aktar",
    export_this: "Aktar",
    ffmpeg_alt_windows: "Alternatif: choco install ffmpeg  ·  macOS: brew install ffmpeg",
    ffmpeg_alt_other: "macOS: brew install ffmpeg",
    ffmpeg_linux: "Dağıtımınızın paket yöneticisiyle ffmpeg kurun (ör. sudo apt install ffmpeg).",
    time_empty: "Zaman boş.",
    time_unreadable: "Zaman okunamadı.",
    time_negative: "Zaman negatif olamaz.",
    time_format: "Zaman biçimi saat:dakika:saniye.salise olmalı.",
    time_minutes: "Dakika ve saniye 60'tan küçük olmalı.",
    time_invalid: "Zaman geçersiz.",
    clip_negative_in: "Giriş negatif olamaz.",
    clip_end_before_start: "Çıkış, girişten sonra olmalı.",
    clip_outside: "Çıkış noktası video süresinin dışında.",
    clip_empty_range: "Geçerli bir aralık yok.",
    clip_at: "{position}. klip: {reason}",
    empty_path: "Yol boş.",
    invalid_path: "Yol geçersiz.",
    path_not_absolute: "Tam dosya yolu gerekli.",
    path_resolve_failed: "Yol çözülemedi. {detail}",
    unsupported_extension: "Bu uzantı desteklenmiyor. mp4, mov, mkv, webm, avi veya m4v kullanın.",
    file_not_found: "Dosya bulunamadı.",
    output_not_dir: "Çıktı yolu bir klasör değil.",
    output_parent_missing: "Çıktı klasörü bulunamadı.",
    output_mkdir_failed: "Çıktı klasörü oluşturulamadı. {detail}",
    duration_unreadable: "Video süresi okunamadı.",
    ffprobe_timeout: "Video bilgisi okunamadı (zaman aşımı).",
    ffprobe_failed: "ffprobe çalıştırılamadı. {detail}",
    video_unreadable_detail: "Video okunamadı. Dosya bozuk olabilir. {detail}",
    video_unreadable: "Video okunamadı.",
    probe_unreadable: "Video bilgisi okunamadı.",
    no_video_stream: "Bu dosyada görüntü akışı yok.",
    export_busy: "Dışa aktarma sürerken yeni video açılmaz.",
    video_missing: "Video dosyası bulunamadı.",
    no_clips: "Dışa aktarılacak klip yok.",
    too_many_clips: "En fazla 1000 klip dışa aktarılabilir.",
    clips_invalid: "Klip listesi geçersiz.",
    output_escapes: "Çıktı yolu klasörün dışına çıkıyor.",
    unique_name_failed: "Benzersiz dosya adı üretilemedi.",
    disk_full: "Diskte yeterli yer yok.",
    permission_denied: "Dosyaya yazma izni yok.",
    output_write_failed: "Çıktı dosyası yazılamadı. {detail}",
    codec_unreadable: "Bu videonun kodeki çözülemedi.",
    ffmpeg_failed: "ffmpeg dışa aktarmayı tamamlayamadı. {detail}",
    ffmpeg_failed_generic: "ffmpeg dışa aktarmayı tamamlayamadı.",
    duration_mismatch: "Klip süresi beklenenden sapıyor (hedef {expected} sn, dosya {actual} sn).",
    export_cancelled: "Dışa aktarma iptal edildi.",
    unexpected: "Beklenmeyen bir hata oluştu.",
    dialog_timeout: "Dosya penceresi zaman aşımına uğradı. Yolu elle yazabilirsiniz.",
    dialog_failed: "Dosya penceresi açılamadı. Yolu elle yapıştırabilirsiniz. {detail}",
    request_unreadable: "İstek okunamadı.",
    request_too_large: "İstek çok büyük.",
    bad_dialog: "İstenen pencere türü geçersiz.",
    not_found: "Adres bulunamadı.",
    page_not_found: "Sayfa bulunamadı.",
    media_forbidden: "Video isteği reddedildi.",
    no_open_video: "Açık video yok.",
    tool_missing: "{name} bulunamadı. ffmpeg kurup Easy Clip'i yeniden başlatın.",
    output_dir_required: "Çıktı klasörü gerekli.",
    exporting_clip: "Klip {index}/{total} dışa aktarılıyor",
    clip_progress: "Klip {index}/{total} · %{percent}",
    retrying_clip: "Klip {index}/{total} yeniden deneniyor",
    accurate_cut: "Klip {index}/{total} kesin kesiliyor",
    export_done: "{count} klip dışa aktarıldı.",
    export_partial: "{done} klip yazıldı, sonra durdu. {reason}",
    exporting: "Dışa aktarılıyor…",
  },
  es: {
    app_name: "Easy Clip",
    tagline: "Clips de un video largo",
    open_video: "Abrir video",
    checking_ffmpeg: "Comprobando ffmpeg",
    ffmpeg_ready: "ffmpeg listo",
    ffmpeg_missing: "falta ffmpeg",
    video_label: "Video",
    path_placeholder: "Ruta completa — pégala o pulsa Examinar",
    browse: "Examinar",
    open: "Abrir",
    ffmpeg_banner_title: "ffmpeg no está instalado.",
    ffmpeg_banner_body: "ffmpeg es necesario para cortar. Después de instalarlo, cierra Easy Clip y ábrelo de nuevo.",
    retry: "Reintentar",
    empty_title: "Elige un video",
    empty_body: "Abre una grabación larga, marca todos los fragmentos que quieras y expórtalos a una carpeta. Un clip puede durar una fracción de segundo o el video entero.",
    meta_placeholder: "La duración, el tamaño y los fotogramas aparecen aquí al abrir un video.",
    play: "Reproducir",
    pause: "Pausa",
    playhead_time: "Tiempo del cabezal",
    volume: "Volumen",
    volume_level: "Nivel de volumen",
    timeline: "Línea de tiempo",
    handle_in: "Punto de entrada",
    handle_out: "Punto de salida",
    in_label: "Entrada",
    out_label: "Salida",
    in_time: "Tiempo de entrada",
    out_time: "Tiempo de salida",
    set_in_title: "Poner la entrada en el cabezal (I)",
    set_out_title: "Poner la salida en el cabezal (O)",
    to_start: "Inicio",
    to_end: "Final",
    selected_range: "intervalo elegido",
    clip_name_label: "Nombre del clip",
    optional: "opcional",
    clip_name_placeholder: "Por ejemplo, escena 1",
    add_clip: "Añadir clip",
    keys_help: "I marca la entrada · O marca la salida · Espacio reproduce · Enter añade un clip · las flechas en la línea de tiempo mueven un fotograma",
    clips_heading: "Clips",
    select_all: "Seleccionar todo",
    select_none: "Quitar selección",
    empty_clips: "Aún no hay clips. Marca la entrada y la salida, luego pulsa Añadir clip. Puedes añadir todos los que quieras; cada uno será un archivo.",
    output_label: "Carpeta de salida",
    output_placeholder: "Carpeta donde se guardarán los clips",
    export_selected: "Exportar selección",
    export_all: "Exportar todo",
    preparing: "Preparando…",
    cancel: "Cancelar",
    language: "Idioma",
    invalid_range: "Intervalo no válido",
    default_clip: "Clip {n}",
    copy_suffix: "copia",
    clip_added: "Se añadió {name}.",
    opened_file: "Se abrió {name}.",
    preview_unlikely: "La vista previa puede no reproducir este archivo ({codec}, {container}). El corte y la exportación sí funcionan.",
    preview_failed: "El navegador no pudo reproducir este video. MKV, AVI y algunos códecs (como HEVC) suelen fallar en la vista previa. Escribe los tiempos y exporta; ffmpeg hace el corte.",
    play_failed: "El navegador no pudo empezar la reproducción. Puedes escribir el tiempo.",
    preview_blocked: "La vista previa no puede reproducirse. Escribe el tiempo; la exportación no se ve afectada.",
    dialog_video: "Se abrió una ventana de archivo. Si no la ves, mira la barra de tareas.",
    dialog_folder: "Se abrió una ventana de carpeta. Si no la ves, mira la barra de tareas.",
    need_path: "Escribe la ruta de un video o pulsa Examinar.",
    server_unreachable: "No se puede conectar con el servidor.",
    request_failed: "La solicitud falló.",
    open_video_first: "Abre un video primero.",
    need_output_dir: "Elige primero una carpeta de salida.",
    no_clips_to_export: "No hay nada que exportar. Marca un intervalo y añade un clip.",
    export_finished: "La exportación terminó.",
    ffmpeg_found: "Se encontró ffmpeg.",
    ffmpeg_still_missing: "Sigue sin encontrarse. Si lo instalaste en una terminal nueva, cierra Easy Clip y ábrelo de nuevo.",
    boot_file: "No abras esta página como archivo. Haz doble clic en EasyClip.exe o run.bat, o ejecuta python3 app.py.",
    boot_server: "No se puede conectar con el servidor. Inicia Easy Clip con EasyClip.exe, run.bat o python3 app.py.",
    meta_audio_yes: "con audio",
    meta_audio_no: "sin audio",
    dur_seconds: "{n} s",
    dur_hms: "{h} h {m} min {s} s",
    dur_ms: "{m} min {s} s",
    drag_title: "Arrastrar para reordenar",
    select_clip: "Seleccionar clip",
    clip_name: "Nombre del clip",
    clip_start: "Inicio del clip",
    clip_end: "Fin del clip",
    move_up: "Arriba",
    move_down: "Abajo",
    duplicate: "Duplicar",
    delete: "Eliminar",
    export_one: "Exportar este clip",
    export_this: "Exportar",
    ffmpeg_alt_windows: "Alternativa: choco install ffmpeg  ·  macOS: brew install ffmpeg",
    ffmpeg_alt_other: "macOS: brew install ffmpeg",
    ffmpeg_linux: "Instala ffmpeg con el gestor de tu distribución (por ejemplo sudo apt install ffmpeg).",
    time_empty: "El tiempo está vacío.",
    time_unreadable: "No se pudo leer el tiempo.",
    time_negative: "El tiempo no puede ser negativo.",
    time_format: "Usa horas:minutos:segundos.milisegundos.",
    time_minutes: "Los minutos y los segundos deben ser menores de 60.",
    time_invalid: "Tiempo no válido.",
    clip_negative_in: "La entrada no puede ser negativa.",
    clip_end_before_start: "La salida debe ser posterior a la entrada.",
    clip_outside: "La salida queda fuera del video.",
    clip_empty_range: "El intervalo está vacío.",
    clip_at: "Clip {position}: {reason}",
    empty_path: "La ruta está vacía.",
    invalid_path: "La ruta no es válida.",
    path_not_absolute: "Hace falta la ruta completa.",
    path_resolve_failed: "No se pudo resolver la ruta. {detail}",
    unsupported_extension: "Esa extensión no está admitida. Usa mp4, mov, mkv, webm, avi o m4v.",
    file_not_found: "Archivo no encontrado.",
    output_not_dir: "La ruta de salida no es una carpeta.",
    output_parent_missing: "No se encontró la carpeta de salida.",
    output_mkdir_failed: "No se pudo crear la carpeta de salida. {detail}",
    duration_unreadable: "No se pudo leer la duración del video.",
    ffprobe_timeout: "Se agotó el tiempo al leer el video.",
    ffprobe_failed: "No se pudo ejecutar ffprobe. {detail}",
    video_unreadable_detail: "No se pudo leer el video. Puede estar dañado. {detail}",
    video_unreadable: "No se pudo leer el video.",
    probe_unreadable: "No se pudo leer la información del video.",
    no_video_stream: "Este archivo no tiene video.",
    export_busy: "No se puede abrir otro video mientras hay una exportación.",
    video_missing: "No se encontró el archivo de video.",
    no_clips: "No hay clips para exportar.",
    too_many_clips: "Se pueden exportar como máximo 1000 clips.",
    clips_invalid: "La lista de clips no es válida.",
    output_escapes: "La ruta de salida sale de la carpeta.",
    unique_name_failed: "No se pudo crear un nombre único.",
    disk_full: "No hay espacio suficiente en el disco.",
    permission_denied: "No hay permiso para escribir el archivo.",
    output_write_failed: "No se pudo escribir el archivo de salida. {detail}",
    codec_unreadable: "No se pudo decodificar el códec de este video.",
    ffmpeg_failed: "ffmpeg no pudo terminar la exportación. {detail}",
    ffmpeg_failed_generic: "ffmpeg no pudo terminar la exportación.",
    duration_mismatch: "La duración no coincide (se esperaban {expected} s, el archivo tiene {actual} s).",
    export_cancelled: "Se canceló la exportación.",
    unexpected: "Ocurrió un error inesperado.",
    dialog_timeout: "La ventana de archivo agotó el tiempo. Puedes escribir la ruta.",
    dialog_failed: "No se pudo abrir la ventana de archivo. Puedes pegar la ruta. {detail}",
    request_unreadable: "No se pudo leer la solicitud.",
    request_too_large: "La solicitud es demasiado grande.",
    bad_dialog: "Ese tipo de ventana no es válido.",
    not_found: "Dirección no encontrada.",
    page_not_found: "Página no encontrada.",
    media_forbidden: "Se rechazó la solicitud del video.",
    no_open_video: "No hay un video abierto.",
    tool_missing: "No se encontró {name}. Instala ffmpeg y vuelve a abrir Easy Clip.",
    output_dir_required: "Hace falta una carpeta de salida.",
    exporting_clip: "Exportando clip {index}/{total}",
    clip_progress: "Clip {index}/{total} · {percent}%",
    retrying_clip: "Reintentando clip {index}/{total}",
    accurate_cut: "Recortando el clip {index}/{total} con precisión",
    export_done: "Se exportaron {count} clips.",
    export_partial: "Se escribieron {done} clips y luego se detuvo. {reason}",
    exporting: "Exportando…",
  },
};

let lang = initialLang();

function initialLang() {
  let saved = "";
  try { saved = localStorage.getItem("easyclip:lang") || ""; } catch (err) { saved = ""; }
  if (saved === "en" || saved === "tr" || saved === "es") return saved;
  const nav = (navigator.language || "tr").toLowerCase();
  if (nav.startsWith("en")) return "en";
  if (nav.startsWith("es")) return "es";
  return "tr";
}

function t(key, params) {
  const table = STRINGS[lang] || STRINGS.tr;
  let data = params || {};
  if ((key === "clip_at" || key === "export_partial") && data.reason) {
    data = Object.assign({}, data, { reason: t(data.reason, data) });
  }
  const template = table[key] || STRINGS.en[key] || STRINGS.tr[key] || key;
  return template.replace(/\{(\w+)\}/g, (_, name) => (data[name] == null ? "" : String(data[name]))).replace(/\s{2,}/g, " ").trim();
}

function applyStaticText() {
  document.documentElement.lang = lang;
  document.title = t("app_name");
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.getAttribute("data-i18n"));
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria")));
  });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    el.title = t(el.getAttribute("data-i18n-title"));
  });
  const langSelect = $("langSelect");
  if (langSelect) {
    langSelect.value = lang;
    langSelect.setAttribute("aria-label", t("language"));
  }
}

const btnOpen = $("btnOpen");
const btnBrowseVideo = $("btnBrowseVideo");
const btnLoadVideo = $("btnLoadVideo");
const btnPlay = $("btnPlay");
const btnSetIn = $("btnSetIn");
const btnSetOut = $("btnSetOut");
const btnToStart = $("btnToStart");
const btnToEnd = $("btnToEnd");
const btnAdd = $("btnAdd");
const btnSelectToggle = $("btnSelectToggle");
const btnBrowseOut = $("btnBrowseOut");
const btnExportSelected = $("btnExportSelected");
const btnExportAll = $("btnExportAll");
const btnCancel = $("btnCancel");
const btnRetry = $("btnRetry");
const langSelect = $("langSelect");

const videoPathInput = $("videoPath");
const outputDirInput = $("outputDir");
const clipName = $("clipName");
const inTime = $("inTime");
const outTime = $("outTime");
const player = $("player");
const stageEmpty = $("stageEmpty");
const previewWarning = $("previewWarning");
const metaLine = $("metaLine");
const currentTime = $("currentTime");
const totalTime = $("totalTime");
const volume = $("volume");
const timeline = $("timeline");
const rangeFill = $("rangeFill");
const playhead = $("playhead");
const handleIn = $("handleIn");
const handleOut = $("handleOut");
const pendingDuration = $("pendingDuration");
const clipList = $("clipList");
const clipEmpty = $("clipEmpty");
const clipCount = $("clipCount");
const notice = $("notice");
const ffmpegBanner = $("ffmpegBanner");
const ffmpegCmd = $("ffmpegCmd");
const ffmpegCmdAlt = $("ffmpegCmdAlt");
const ffmpegDot = $("ffmpegDot");
const ffmpegLabel = $("ffmpegLabel");
const progressWrap = $("progressWrap");
const progressTrack = $("progressTrack");
const progressBar = $("progressBar");
const progressText = $("progressText");
const resultFiles = $("resultFiles");

let mediaToken = "";
let videoPath = "";
let videoDuration = 0;
let fps = 30;
let clips = [];
let inPoint = 0;
let outPoint = 0;
let manualPlayhead = 0;
let exporting = false;
let dialogOpen = false;
let scrubbing = false;
let draggingMark = null;
let dragId = null;
let lastStatus = null;
let lastMedia = null;
let lastJob = null;
let noticeState = { code: "", kind: "", params: {} };
let warningState = { code: "", params: {} };
let seekTimer = 0;

function storeGet(key) {
  try {
    const next = localStorage.getItem(`easyclip:${key}`);
    if (next != null) return next;
    const old = localStorage.getItem(`klip:${key}`);
    if (old != null) {
      localStorage.setItem(`easyclip:${key}`, old);
      return old;
    }
  } catch (err) { /* storage unavailable */ }
  return null;
}

function storeSet(key, value) {
  try { localStorage.setItem(`easyclip:${key}`, value); } catch (err) { /* ignore */ }
}

function uid() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return `c${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`;
}

function isTyping(el) {
  if (!el || !el.tagName) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
}

function roundMs(value) {
  return Math.round(value * 1000) / 1000;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function formatTimecode(seconds) {
  let ms = Math.round(Math.max(0, Number(seconds) || 0) * 1000);
  const h = Math.floor(ms / 3600000);
  ms %= 3600000;
  const m = Math.floor(ms / 60000);
  ms %= 60000;
  const s = Math.floor(ms / 1000);
  const milli = ms % 1000;
  const pad = (n, width = 2) => String(n).padStart(width, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)}.${pad(milli, 3)}`;
}

function coded(code) {
  const err = new Error(code);
  err.code = code;
  return err;
}

function parseTimecode(text) {
  let raw = String(text).trim().replace(",", ".");
  if (raw.endsWith(".")) raw = raw.slice(0, -1);
  if (!raw) throw coded("time_empty");
  if (/^\d+(\.\d+)?$/.test(raw)) {
    const value = Number(raw);
    if (value < 0) throw coded("time_negative");
    return value;
  }
  const parts = raw.split(":");
  if (parts.length < 2 || parts.length > 3) throw coded("time_format");
  const nums = parts.map((part) => {
    if (!/^\d+(\.\d+)?$/.test(part)) throw coded("time_unreadable");
    return Number(part);
  });
  let h = 0;
  let m = 0;
  let s = 0;
  if (nums.length === 3) [h, m, s] = nums;
  else [m, s] = nums;
  if (m >= 60 || s >= 60) throw coded("time_minutes");
  if (h < 0 || m < 0 || s < 0) throw coded("time_negative");
  return h * 3600 + m * 60 + s;
}

function formatHuman(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "—";
  const loc = LOCALES[lang] || "tr-TR";
  if (seconds < 60) {
    const rounded = Math.round(seconds * 10) / 10;
    const text = rounded.toLocaleString(loc, {
      minimumFractionDigits: seconds < 10 ? 1 : 0,
      maximumFractionDigits: 1,
    });
    return t("dur_seconds", { n: text });
  }
  const total = Math.round(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return t("dur_hms", { h, m, s });
  return t("dur_ms", { m, s });
}

function baseName(path) {
  const parts = String(path).split(/[/\\]/);
  return parts[parts.length - 1] || path;
}

function setNotice(code, kind, params) {
  noticeState = { code: code || "", kind: kind || "", params: params || {} };
  const message = code ? t(code, noticeState.params) : "";
  notice.hidden = !message;
  notice.textContent = message;
  notice.className = `notice${kind ? ` ${kind}` : ""}`;
  notice.setAttribute("role", kind === "err" ? "alert" : "status");
}

function showError(err) {
  if (err && err.code) setNotice(err.code, "err", err.params || {});
  else setNotice("request_failed", "err");
}

async function api(url, options) {
  const opts = options ? Object.assign({}, options) : {};
  const headers = Object.assign({ "Accept-Language": lang }, opts.headers || {});
  if (typeof opts.body === "string") {
    try {
      const parsed = JSON.parse(opts.body);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) parsed.lang = lang;
      opts.body = JSON.stringify(parsed);
    } catch (err) { /* keep the original body */ }
  }
  opts.headers = headers;
  let response;
  try {
    response = await fetch(url, opts);
  } catch (err) {
    throw coded("server_unreachable");
  }
  let data = {};
  try { data = await response.json(); } catch (err) { data = {}; }
  if (!response.ok || data.ok === false) {
    const error = coded(data.error || "request_failed");
    error.params = data.params || {};
    error.message = t(error.code, error.params);
    throw error;
  }
  return data;
}

function rangeError(start, end) {
  if (!Number.isFinite(start) || !Number.isFinite(end)) return "time_invalid";
  if (start < -0.0005) return "clip_negative_in";
  if (videoDuration && end > videoDuration + 0.08) return "clip_outside";
  const s = Math.max(0, start);
  const e = videoDuration ? Math.min(end, videoDuration) : end;
  if (e <= s) return "clip_end_before_start";
  return null;
}

function activeDuration() {
  const media = Number(player.duration);
  if (Number.isFinite(media) && media > 0 && media !== Infinity) return media;
  return videoDuration || 0;
}

function getPlayhead() {
  if (scrubbing || draggingMark !== null) return manualPlayhead;
  if (player.seeking) return manualPlayhead;
  if (player.src && !player.error && player.readyState >= 1) return player.currentTime || 0;
  return manualPlayhead;
}

function paintPlayhead() {
  const duration = videoDuration || activeDuration() || 0;
  const time = getPlayhead();
  const pct = duration ? (time / duration) * 100 : 0;
  playhead.style.left = `${pct}%`;
  if (document.activeElement !== currentTime) currentTime.value = formatTimecode(time);
  timeline.setAttribute("aria-valuemax", String(Math.round(duration * 1000)));
  timeline.setAttribute("aria-valuenow", String(Math.round(time * 1000)));
}

function positionMarks() {
  const duration = videoDuration || 0;
  if (!duration) {
    rangeFill.style.left = "0%";
    rangeFill.style.width = "0%";
    handleIn.style.left = "0%";
    handleOut.style.left = "0%";
    return;
  }
  const left = (inPoint / duration) * 100;
  const right = (outPoint / duration) * 100;
  rangeFill.style.left = `${left}%`;
  rangeFill.style.width = `${Math.max(0, right - left)}%`;
  handleIn.style.left = `${left}%`;
  handleOut.style.left = `${right}%`;
}

function updateMarks() {
  if (document.activeElement !== inTime) inTime.value = formatTimecode(inPoint);
  if (document.activeElement !== outTime) outTime.value = formatTimecode(outPoint);
  const valid = Boolean(videoPath) && rangeError(inPoint, outPoint) === null;
  const span = outPoint - inPoint;
  if (!videoPath) pendingDuration.textContent = "—";
  else pendingDuration.textContent = valid ? formatHuman(span) : t("invalid_range");
  pendingDuration.classList.toggle("bad", Boolean(videoPath) && !valid);
  btnAdd.disabled = !videoPath || !valid || exporting;
  timeline.classList.toggle("disabled", !(videoDuration > 0));
  btnPlay.disabled = !(videoDuration > 0) || exporting;
  positionMarks();
}

function seekTo(time) {
  const duration = activeDuration();
  const clamped = duration ? clamp(time, 0, duration) : Math.max(0, time);
  manualPlayhead = clamped;
  if (player.src && !player.error && duration) {
    const target = Math.min(clamped, Math.max(0, duration - 0.001));
    try { player.currentTime = target; } catch (err) { /* the clock still shows the request */ }
  }
  paintPlayhead();
}

function scheduleSeek() {
  if (seekTimer) return;
  seekTimer = window.setTimeout(() => {
    seekTimer = 0;
    if (scrubbing || draggingMark) seekTo(manualPlayhead);
  }, 90);
}

function timeFromPointer(event) {
  const rect = timeline.getBoundingClientRect();
  const width = rect.width || 1;
  const x = clamp(event.clientX - rect.left, 0, width);
  return (videoDuration || 0) * (x / width);
}

function commitPlayhead() {
  try {
    seekTo(parseTimecode(currentTime.value));
    setNotice("");
  } catch (err) {
    setNotice(err.code || "time_unreadable", "err");
    paintPlayhead();
  }
}

function setInAtPlayhead() {
  if (!videoDuration) return;
  inPoint = roundMs(clamp(getPlayhead(), 0, videoDuration));
  updateMarks();
  saveSession();
}

function setOutAtPlayhead() {
  if (!videoDuration) return;
  outPoint = roundMs(clamp(getPlayhead(), 0, videoDuration));
  updateMarks();
  saveSession();
}

function commitMark(which) {
  const input = which === "in" ? inTime : outTime;
  try {
    const value = parseTimecode(input.value);
    if (which === "in") inPoint = value;
    else outPoint = value;
    setNotice("");
  } catch (err) {
    setNotice(err.code || "time_unreadable", "err");
  }
  updateMarks();
  saveSession();
}

function defaultName() {
  return t("default_clip", { n: clips.length + 1 });
}

function addClip() {
  if (!videoPath) {
    setNotice("open_video_first", "err");
    return;
  }
  const error = rangeError(inPoint, outPoint);
  if (error) {
    setNotice(error, "err");
    return;
  }
  const start = roundMs(Math.max(0, inPoint));
  const end = roundMs(videoDuration ? Math.min(outPoint, videoDuration) : outPoint);
  const name = clipName.value.trim() || defaultName();
  clips.push({ id: uid(), name, start, end, selected: true });
  clipName.value = "";
  setNotice("clip_added", "ok", { name });
  renderClips();
  saveSession();
}

function saveSession() {
  try {
    if (videoPath) {
      storeSet("lastVideo", videoPath);
      storeSet(`session:${videoPath}`, JSON.stringify({ clips, inPoint, outPoint }));
    }
    const folder = outputDirInput.value.trim();
    if (folder) storeSet("outputDir", folder);
  } catch (err) { /* ignore full storage */ }
}

function restoreSession(path) {
  try {
    const raw = storeGet(`session:${path}`);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.clips)) return null;
    return data;
  } catch (err) {
    return null;
  }
}

function updateExportLabels() {
  const selected = clips.filter((clip) => clip.selected).length;
  btnExportAll.textContent = clips.length ? `${t("export_all")} (${clips.length})` : t("export_all");
  btnExportSelected.textContent = `${t("export_selected")} (${selected})`;
  const allOn = clips.length > 0 && clips.every((clip) => clip.selected);
  btnSelectToggle.textContent = allOn ? t("select_none") : t("select_all");
  btnSelectToggle.disabled = clips.length === 0;
}

function renderClips() {
  clipList.replaceChildren();
  clipCount.textContent = String(clips.length);
  const empty = clips.length === 0;
  clipEmpty.hidden = !empty;
  clipList.hidden = empty;
  clips.forEach((clip, index) => clipList.appendChild(buildClipRow(clip, index)));
  updateExportLabels();
}

function buildClipRow(clip, index) {
  const row = document.createElement("article");
  row.className = "clip";
  row.dataset.id = clip.id;

  const top = document.createElement("div");
  top.className = "clip-top";

  const drag = document.createElement("span");
  drag.className = "drag";
  drag.draggable = true;
  drag.title = t("drag_title");
  drag.textContent = "⋮⋮";
  drag.addEventListener("dragstart", (event) => {
    dragId = clip.id;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", clip.id);
    row.classList.add("dragging");
  });
  drag.addEventListener("dragend", () => {
    dragId = null;
    row.classList.remove("dragging");
  });

  const checkWrap = document.createElement("label");
  checkWrap.className = "check";
  const check = document.createElement("input");
  check.type = "checkbox";
  check.checked = clip.selected !== false;
  check.setAttribute("aria-label", t("select_clip"));
  check.addEventListener("change", () => {
    clip.selected = check.checked;
    updateExportLabels();
    saveSession();
  });
  checkWrap.appendChild(check);

  const name = document.createElement("input");
  name.className = "clip-name";
  name.type = "text";
  name.maxLength = 80;
  name.value = clip.name;
  name.ariaLabel = t("clip_name");
  name.addEventListener("input", () => {
    clip.name = name.value;
    saveSession();
  });

  const dur = document.createElement("span");
  dur.className = "clip-dur";
  dur.textContent = formatHuman(clip.end - clip.start);
  top.append(drag, checkWrap, name, dur);

  const times = document.createElement("div");
  times.className = "clip-times";
  const startInput = document.createElement("input");
  startInput.className = "time";
  startInput.value = formatTimecode(clip.start);
  startInput.spellcheck = false;
  startInput.ariaLabel = t("clip_start");
  const endInput = document.createElement("input");
  endInput.className = "time";
  endInput.value = formatTimecode(clip.end);
  endInput.spellcheck = false;
  endInput.ariaLabel = t("clip_end");
  const arrow = document.createElement("span");
  arrow.className = "arrow";
  arrow.textContent = "→";
  startInput.addEventListener("change", () => commitClipTime(clip.id, "start", startInput.value));
  endInput.addEventListener("change", () => commitClipTime(clip.id, "end", endInput.value));
  times.append(startInput, arrow, endInput);

  const actions = document.createElement("div");
  actions.className = "clip-actions";
  actions.append(
    iconButton(t("move_up"), "↑", index === 0, () => moveClip(clip.id, -1)),
    iconButton(t("move_down"), "↓", index === clips.length - 1, () => moveClip(clip.id, 1)),
    iconButton(t("duplicate"), t("duplicate"), false, () => duplicateClip(clip.id)),
    iconButton(t("delete"), t("delete"), false, () => deleteClip(clip.id)),
    iconButton(t("export_one"), t("export_this"), false, () => exportOne(clip.id)),
  );

  row.addEventListener("dragover", (event) => {
    if (!dragId) return;
    event.preventDefault();
    row.classList.add("drop-target");
  });
  row.addEventListener("dragleave", () => row.classList.remove("drop-target"));
  row.addEventListener("drop", (event) => {
    event.preventDefault();
    row.classList.remove("drop-target");
    const from = clips.findIndex((item) => item.id === dragId);
    const to = clips.findIndex((item) => item.id === clip.id);
    if (from < 0 || to < 0 || from === to) return;
    const [item] = clips.splice(from, 1);
    clips.splice(to, 0, item);
    renderClips();
    saveSession();
  });

  row.append(top, times, actions);
  return row;
}

function iconButton(label, text, disabled, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = text;
  button.title = label;
  button.setAttribute("aria-label", label);
  button.disabled = disabled;
  button.addEventListener("click", onClick);
  return button;
}

function commitClipTime(id, which, text) {
  const clip = clips.find((item) => item.id === id);
  if (!clip) return;
  let value;
  try {
    value = parseTimecode(text);
  } catch (err) {
    setNotice(err.code || "time_unreadable", "err");
    renderClips();
    return;
  }
  const start = which === "start" ? value : clip.start;
  const end = which === "end" ? value : clip.end;
  const error = rangeError(start, end);
  if (error) {
    setNotice(error, "err");
    renderClips();
    return;
  }
  clip.start = roundMs(Math.max(0, start));
  clip.end = roundMs(videoDuration ? Math.min(end, videoDuration) : end);
  setNotice("");
  renderClips();
  saveSession();
}

function moveClip(id, direction) {
  const index = clips.findIndex((item) => item.id === id);
  const next = index + direction;
  if (index < 0 || next < 0 || next >= clips.length) return;
  const [item] = clips.splice(index, 1);
  clips.splice(next, 0, item);
  renderClips();
  saveSession();
}

function duplicateClip(id) {
  const index = clips.findIndex((item) => item.id === id);
  if (index < 0) return;
  const source = clips[index];
  const copy = {
    ...source,
    id: uid(),
    name: `${source.name} ${t("copy_suffix")}`.slice(0, 80),
    selected: true,
  };
  clips.splice(index + 1, 0, copy);
  renderClips();
  saveSession();
}

function deleteClip(id) {
  clips = clips.filter((item) => item.id !== id);
  renderClips();
  saveSession();
}

function metaText(media) {
  const bits = [];
  if (media.width && media.height) bits.push(`${media.width}×${media.height}`);
  if (media.fps) {
    bits.push(`${Number(media.fps).toLocaleString(LOCALES[lang] || "tr-TR", { maximumFractionDigits: 2 })} fps`);
  }
  bits.push(formatTimecode(media.duration));
  bits.push(media.hasAudio ? t("meta_audio_yes") : t("meta_audio_no"));
  return bits.join(" · ");
}

function applySession(media) {
  const saved = restoreSession(media.path);
  if (saved) {
    clips = saved.clips
      .filter((clip) => clip && Number.isFinite(Number(clip.start)) && Number.isFinite(Number(clip.end)))
      .map((clip) => ({
        id: clip.id || uid(),
        name: String(clip.name || t("default_clip", { n: "" })).slice(0, 80),
        start: Number(clip.start),
        end: Number(clip.end),
        selected: clip.selected !== false,
      }))
      .filter((clip) => rangeError(clip.start, clip.end) === null);
    inPoint = Number.isFinite(Number(saved.inPoint)) ? Number(saved.inPoint) : 0;
    outPoint = Number.isFinite(Number(saved.outPoint)) ? Number(saved.outPoint) : Math.min(media.duration, 10);
  } else {
    clips = [];
    inPoint = 0;
    outPoint = Math.min(media.duration, 10);
  }
  if (inPoint < 0) inPoint = 0;
  if (outPoint > media.duration) outPoint = media.duration;
  if (outPoint <= inPoint) outPoint = media.duration;
}

function showPreview(media) {
  if (media.previewLikely) {
    warningState = { code: "", params: {} };
    previewWarning.hidden = true;
    return;
  }
  warningState = {
    code: "preview_unlikely",
    params: { codec: media.videoCodec || "?", container: media.container || "?" },
  };
  previewWarning.hidden = false;
  previewWarning.textContent = t(warningState.code, warningState.params);
}

async function openVideo(path) {
  const data = await api("/api/probe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ path }),
  });
  const media = data.media;
  lastMedia = media;
  videoPath = media.path;
  videoDuration = media.duration;
  fps = media.fps || 30;
  videoPathInput.value = media.path;
  applySession(media);
  stageEmpty.hidden = true;
  player.hidden = false;
  manualPlayhead = 0;
  player.src = `/media?token=${encodeURIComponent(mediaToken)}&v=${encodeURIComponent(media.mtime)}`;
  player.load();
  totalTime.textContent = formatTimecode(videoDuration);
  metaLine.textContent = metaText(media);
  showPreview(media);
  updateMarks();
  paintPlayhead();
  renderClips();
  saveSession();
  setNotice("opened_file", "ok", { name: media.filename });
}

function syncPlayButton() {
  btnPlay.textContent = player.paused ? t("play") : t("pause");
}

function togglePlay() {
  if (!videoPath) return;
  if (!player.src || player.error) {
    setNotice("preview_blocked", "warn");
    return;
  }
  if (player.paused) {
    player.play().catch(() => setNotice("play_failed", "warn"));
  } else {
    player.pause();
  }
}

function tick() {
  if (!player.paused && !player.ended) {
    paintPlayhead();
    requestAnimationFrame(tick);
  }
}

async function browse(kind) {
  if (dialogOpen) return null;
  dialogOpen = true;
  setNotice(kind === "video" ? "dialog_video" : "dialog_folder", "warn");
  try {
    const data = await api("/api/dialog", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, lang }),
    });
    setNotice("");
    return data.path || null;
  } finally {
    dialogOpen = false;
  }
}

function syncExportLock() {
  btnCancel.hidden = !exporting;
  btnExportAll.disabled = exporting;
  btnExportSelected.disabled = exporting;
  btnOpen.disabled = exporting;
  btnLoadVideo.disabled = exporting;
  btnBrowseVideo.disabled = exporting;
  updateMarks();
}

function jobText(data) {
  const code = data.messageCode || data.message || "";
  if (!code) return t("exporting");
  return t(code, data.messageParams || {});
}

async function exportList(list) {
  if (exporting) return;
  if (!videoPath) {
    setNotice("open_video_first", "err");
    return;
  }
  if (!outputDirInput.value.trim()) {
    setNotice("need_output_dir", "err");
    return;
  }
  if (!list.length) {
    setNotice("no_clips_to_export", "err");
    return;
  }
  exporting = true;
  syncExportLock();
  progressWrap.hidden = false;
  progressBar.style.width = "0%";
  progressTrack.setAttribute("aria-valuenow", "0");
  progressText.textContent = t("preparing");
  resultFiles.textContent = "";
  try {
    const started = await api("/api/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        outputDir: outputDirInput.value.trim(),
        lang,
        clips: list.map((clip) => ({
          name: clip.name,
          start: clip.start,
          end: clip.end,
          index: clips.indexOf(clip) + 1,
        })),
      }),
    });
    if (started.outputDir) {
      outputDirInput.value = started.outputDir;
      saveSession();
    }
    await pollExport();
  } catch (err) {
    exporting = false;
    syncExportLock();
    progressWrap.hidden = true;
    showError(err);
  }
}

async function pollExport() {
  const data = await api("/api/export/status");
  lastJob = data;
  const pct = Math.max(0, Math.min(100, data.percent || 0));
  progressBar.style.width = `${pct}%`;
  progressTrack.setAttribute("aria-valuenow", String(Math.round(pct)));
  progressText.textContent = jobText(data);
  if (data.outputDir) outputDirInput.value = data.outputDir;
  if (data.running) {
    window.setTimeout(() => {
      pollExport().catch((err) => {
        exporting = false;
        syncExportLock();
        showError(err);
      });
    }, 350);
    return;
  }
  exporting = false;
  syncExportLock();
  resultFiles.textContent = (data.files || []).map(baseName).join("  ·  ");
  if (data.error) setNotice(data.error, data.cancelled ? "warn" : "err", data.params || {});
  else setNotice(data.messageCode || "export_finished", "ok", data.messageParams || {});
}

function exportSelected() { exportList(clips.filter((clip) => clip.selected)); }
function exportAll() { exportList(clips.slice()); }
function exportOne(id) {
  const clip = clips.find((item) => item.id === id);
  if (clip) exportList([clip]);
}

function renderFfmpeg(status) {
  lastStatus = status;
  const ok = Boolean(status.ffmpeg && status.ffprobe);
  ffmpegDot.classList.toggle("ok", ok);
  ffmpegDot.classList.toggle("bad", !ok);
  ffmpegLabel.textContent = ok ? t("ffmpeg_ready") : t("ffmpeg_missing");
  ffmpegPill.title = status.ffmpegVersion || "";
  ffmpegBanner.hidden = ok;
  if (ok) return;
  if (status.platform === "macos") {
    ffmpegCmd.textContent = "brew install ffmpeg";
    ffmpegCmdAlt.textContent = t("ffmpeg_alt_windows");
  } else if (status.platform === "windows") {
    ffmpegCmd.textContent = "winget install Gyan.FFmpeg";
    ffmpegCmdAlt.textContent = t("ffmpeg_alt_windows");
  } else {
    ffmpegCmd.textContent = t("ffmpeg_linux");
    ffmpegCmdAlt.textContent = t("ffmpeg_alt_other");
  }
}

function refreshLanguage() {
  applyStaticText();
  updateMarks();
  renderClips();
  syncPlayButton();
  paintPlayhead();
  if (lastStatus) renderFfmpeg(lastStatus);
  if (lastMedia) {
    metaLine.textContent = metaText(lastMedia);
    if (warningState.code) previewWarning.textContent = t(warningState.code, warningState.params);
  }
  if (noticeState.code) setNotice(noticeState.code, noticeState.kind, noticeState.params);
  if (lastJob && !progressWrap.hidden) progressText.textContent = jobText(lastJob);
}

function bindHandle(element, which) {
  element.addEventListener("pointerdown", (event) => {
    if (!videoDuration) return;
    event.stopPropagation();
    event.preventDefault();
    draggingMark = which;
    element.setPointerCapture(event.pointerId);
  });
  element.addEventListener("pointermove", (event) => {
    if (draggingMark !== which || !videoDuration) return;
    const time = roundMs(clamp(timeFromPointer(event), 0, videoDuration));
    if (which === "in") inPoint = time;
    else outPoint = time;
    manualPlayhead = time;
    scheduleSeek();
    updateMarks();
    paintPlayhead();
  });
  element.addEventListener("pointerup", () => {
    if (draggingMark === which) {
      draggingMark = null;
      seekTo(manualPlayhead);
    }
    saveSession();
  });
}

function showBootError(code) {
  document.body.replaceChildren();
  const main = document.createElement("main");
  main.className = "boot-error";
  const heading = document.createElement("h1");
  heading.textContent = t("app_name");
  const paragraph = document.createElement("p");
  paragraph.textContent = t(code);
  main.append(heading, paragraph);
  document.body.append(main);
}

btnOpen.addEventListener("click", async () => {
  try {
    const path = await browse("video");
    if (!path) return;
    videoPathInput.value = path;
    await openVideo(path);
  } catch (err) { showError(err); }
});

btnBrowseVideo.addEventListener("click", async () => {
  try {
    const path = await browse("video");
    if (!path) return;
    videoPathInput.value = path;
    await openVideo(path);
  } catch (err) { showError(err); }
});

btnLoadVideo.addEventListener("click", async () => {
  const path = videoPathInput.value.trim();
  if (!path) {
    setNotice("need_path", "err");
    return;
  }
  try { await openVideo(path); } catch (err) { showError(err); }
});

btnBrowseOut.addEventListener("click", async () => {
  try {
    const path = await browse("folder");
    if (!path) return;
    outputDirInput.value = path;
    saveSession();
  } catch (err) { showError(err); }
});

outputDirInput.addEventListener("change", saveSession);
btnPlay.addEventListener("click", togglePlay);
player.addEventListener("click", togglePlay);
player.addEventListener("play", () => {
  syncPlayButton();
  requestAnimationFrame(tick);
});
player.addEventListener("pause", syncPlayButton);
player.addEventListener("ended", () => {
  syncPlayButton();
  paintPlayhead();
});
player.addEventListener("timeupdate", paintPlayhead);
player.addEventListener("seeked", () => {
  manualPlayhead = player.currentTime || manualPlayhead;
  paintPlayhead();
});
player.addEventListener("loadedmetadata", () => {
  if (manualPlayhead > 0.05) seekTo(manualPlayhead);
});
player.addEventListener("error", () => {
  warningState = { code: "preview_failed", params: {} };
  previewWarning.hidden = false;
  previewWarning.textContent = t("preview_failed");
});
player.addEventListener("dblclick", () => {
  if (!player.src) return;
  if (document.fullscreenElement) document.exitFullscreen();
  else player.requestFullscreen().catch(() => {});
});

volume.addEventListener("input", () => {
  player.volume = Number(volume.value);
  player.muted = player.volume === 0;
});

btnSetIn.addEventListener("click", setInAtPlayhead);
btnSetOut.addEventListener("click", setOutAtPlayhead);
btnToStart.addEventListener("click", () => {
  inPoint = 0;
  updateMarks();
  saveSession();
});
btnToEnd.addEventListener("click", () => {
  if (!videoDuration) return;
  outPoint = videoDuration;
  updateMarks();
  saveSession();
});
inTime.addEventListener("change", () => commitMark("in"));
outTime.addEventListener("change", () => commitMark("out"));
inTime.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    commitMark("in");
  }
});
outTime.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    commitMark("out");
  }
});
currentTime.addEventListener("change", commitPlayhead);
currentTime.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    commitPlayhead();
  }
});
btnAdd.addEventListener("click", addClip);
clipName.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    addClip();
  }
});

timeline.addEventListener("pointerdown", (event) => {
  if (!videoDuration || event.target.closest(".mark-handle")) return;
  scrubbing = true;
  timeline.setPointerCapture(event.pointerId);
  seekTo(timeFromPointer(event));
});
timeline.addEventListener("pointermove", (event) => {
  if (!scrubbing) return;
  const time = timeFromPointer(event);
  manualPlayhead = time;
  scheduleSeek();
  paintPlayhead();
});
timeline.addEventListener("pointerup", () => {
  if (!scrubbing) return;
  scrubbing = false;
  seekTo(manualPlayhead);
});
timeline.addEventListener("pointercancel", () => {
  scrubbing = false;
});
timeline.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  const step = event.shiftKey ? 1 : (fps ? 1 / fps : 0.1);
  const dir = event.key === "ArrowLeft" ? -1 : 1;
  seekTo(getPlayhead() + dir * step);
});

bindHandle(handleIn, "in");
bindHandle(handleOut, "out");

btnSelectToggle.addEventListener("click", () => {
  const turnOn = !clips.every((clip) => clip.selected);
  clips.forEach((clip) => { clip.selected = turnOn; });
  renderClips();
  saveSession();
});

btnExportSelected.addEventListener("click", exportSelected);
btnExportAll.addEventListener("click", exportAll);
btnCancel.addEventListener("click", async () => {
  try {
    await api("/api/export/cancel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
  } catch (err) { showError(err); }
});

btnRetry.addEventListener("click", async () => {
  try {
    const status = await api("/api/status?refresh=1");
    renderFfmpeg(status);
    if (status.ffmpeg && status.ffprobe) setNotice("ffmpeg_found", "ok");
    else setNotice("ffmpeg_still_missing", "warn");
  } catch (err) { showError(err); }
});

langSelect.addEventListener("change", () => {
  const next = langSelect.value;
  if (!STRINGS[next]) return;
  lang = next;
  storeSet("lang", lang);
  refreshLanguage();
});

document.addEventListener("keydown", (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const typing = isTyping(event.target);
  if (event.code === "Space" && !typing && event.target.tagName !== "BUTTON") {
    event.preventDefault();
    togglePlay();
    return;
  }
  if (typing) return;
  if (event.key === "Enter") {
    event.preventDefault();
    addClip();
    return;
  }
  if (["i", "I", "ı", "İ"].includes(event.key)) {
    event.preventDefault();
    setInAtPlayhead();
  } else if (event.key === "o" || event.key === "O" || event.key === "ó" || event.key === "Ó") {
    event.preventDefault();
    setOutAtPlayhead();
  }
});

async function boot() {
  applyStaticText();
  if (location.protocol === "file:") {
    showBootError("boot_file");
    return;
  }
  updateMarks();
  renderClips();
  try {
    const status = await api("/api/status");
    mediaToken = status.mediaToken || "";
    renderFfmpeg(status);
    const savedOut = storeGet("outputDir");
    if (savedOut) outputDirInput.value = savedOut;
    const last = storeGet("lastVideo");
    if (last) videoPathInput.value = last;
    if (last && status.ffprobe) {
      try { await openVideo(last); } catch (err) { showError(err); }
    }
  } catch (err) {
    setNotice("boot_server", "err");
  }
}

boot();
