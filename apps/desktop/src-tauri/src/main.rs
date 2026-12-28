// Pas de console sous Windows en version publiée.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{
    menu::{Menu, MenuItem},
    tray::TrayIconBuilder,
    Manager, WindowEvent,
};

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            let ouvrir = MenuItem::with_id(app, "ouvrir", "Ouvrir", true, None::<&str>)?;
            let quitter = MenuItem::with_id(app, "quitter", "Quitter", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&ouvrir, &quitter])?;
            let mut barre = TrayIconBuilder::new()
                .tooltip("QuietWave")
                .menu(&menu)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "ouvrir" => {
                        if let Some(fenetre) = app.get_webview_window("main") {
                            let _ = fenetre.show();
                            let _ = fenetre.unminimize();
                            let _ = fenetre.set_focus();
                        }
                    }
                    "quitter" => app.exit(0),
                    _ => {}
                });
            if let Some(icone) = app.default_window_icon() {
                barre = barre.icon(icone.clone());
            }
            barre.build(app)?;
            Ok(())
        })
        // Fermer la fenêtre la cache : le son continue, seul « Quitter » arrête l'app.
        .on_window_event(|fenetre, event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                let _ = fenetre.hide();
            }
        })
        .run(tauri::generate_context!())
        .expect("échec du lancement de QuietWave");
}
