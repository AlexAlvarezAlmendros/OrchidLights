fn main() {
    // The app's own commands must be declared for the ACL to generate their
    // allow-* permissions -- without this, a REMOTE origin (our daemon page)
    // gets "not allowed. Plugin not found" on every invoke, silently in
    // production. The capability then grants them to the loopback origin.
    //
    // Every command the PAGE invokes goes here and in the capability. One
    // left out is refused without a word: Ctrl+F11 and leaving the kiosk
    // were, for as long as they existed. The window commands are not listed
    // because only the tray opens windows, from Rust.
    tauri_build::try_build(tauri_build::Attributes::new().app_manifest(
        tauri_build::AppManifest::new().commands(&[
            "pick_open_file",
            "pick_save_file",
            "take_pending_open",
            "resolve_close",
            "toggle_fullscreen",
            "enter_kiosk",
            "leave_kiosk",
        ]),
    ))
    .expect("tauri-build");
}
