// Pas de console sous Windows en version publiée.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{
    menu::{CheckMenuItem, Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Emitter, Manager, WindowEvent,
};
use tauri_plugin_autostart::{ManagerExt, MacosLauncher};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Shortcut, ShortcutState};
use tauri_plugin_updater::UpdaterExt;

// La fenêtre écoute cet événement et bascule le lecteur (voir apps/web/src/tauri.ts).
const BASCULER: &str = "basculer-lecture";

fn basculer(app: &AppHandle) {
    let _ = app.emit(BASCULER, ());
}

fn montrer(app: &AppHandle) {
    if let Some(fenetre) = app.get_webview_window("main") {
        let _ = fenetre.show();
        let _ = fenetre.unminimize();
        let _ = fenetre.set_focus();
    }
}

// Cherche une mise à jour, la installe puis relance l'app. Sans mise à jour, rien ne change.
fn verifier_mise_a_jour(app: AppHandle) {
    tauri::async_runtime::spawn(async move {
        let resultat = async {
            if let Some(mise_a_jour) = app.updater()?.check().await? {
                mise_a_jour.download_and_install(|_, _| {}, || {}).await?;
                app.restart();
            }
            Ok::<(), tauri_plugin_updater::Error>(())
        }
        .await;
        if let Err(erreur) = resultat {
            eprintln!("mise à jour : {erreur}");
        }
    });
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_autostart::init(MacosLauncher::LaunchAgent, None))
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, raccourci, evenement| {
                    if evenement.state() == ShortcutState::Pressed
                        && *raccourci == Shortcut::new(None, Code::MediaPlayPause)
                    {
                        basculer(app);
                    }
                })
                .build(),
        )
        .setup(|app| {
            // Sur Mac, pas d'icône dans le Dock : l'app vit dans la barre des menus.
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);

            // Une touche déjà prise par une autre app ne doit pas empêcher le lancement.
            if let Err(erreur) = app.global_shortcut().register(Shortcut::new(None, Code::MediaPlayPause)) {
                eprintln!("touche multimédia non enregistrée : {erreur}");
            }

            let demarrage_actif = app.autolaunch().is_enabled().unwrap_or(false);
            let ouvrir = MenuItem::with_id(app, "ouvrir", "Ouvrir", true, None::<&str>)?;
            let demarrage = CheckMenuItem::with_id(
                app,
                "demarrage",
                "Lancer au démarrage",
                true,
                demarrage_actif,
                None::<&str>,
            )?;
            let mise_a_jour = MenuItem::with_id(
                app,
                "mise-a-jour",
                "Rechercher les mises à jour",
                true,
                None::<&str>,
            )?;
            let quitter = MenuItem::with_id(app, "quitter", "Quitter", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&ouvrir, &demarrage, &mise_a_jour, &quitter])?;

            let demarrage_menu = demarrage.clone();
            let mut barre = TrayIconBuilder::new()
                .tooltip("QuietWave")
                .menu(&menu)
                // Clic gauche : lecture / pause. Le menu s'ouvre au clic droit.
                .show_menu_on_left_click(false)
                .on_tray_icon_event(|barre, evenement| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = evenement
                    {
                        basculer(barre.app_handle());
                    }
                })
                .on_menu_event(move |app, evenement| match evenement.id.as_ref() {
                    "ouvrir" => montrer(app),
                    "demarrage" => {
                        let lancement = app.autolaunch();
                        let actif = lancement.is_enabled().unwrap_or(false);
                        let resultat = if actif { lancement.disable() } else { lancement.enable() };
                        match resultat {
                            Ok(()) => {
                                let _ = demarrage_menu.set_checked(!actif);
                            }
                            Err(erreur) => eprintln!("démarrage automatique : {erreur}"),
                        }
                    }
                    "mise-a-jour" => verifier_mise_a_jour(app.clone()),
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
        .on_window_event(|fenetre, evenement| {
            if let WindowEvent::CloseRequested { api, .. } = evenement {
                api.prevent_close();
                let _ = fenetre.hide();
            }
        })
        .run(tauri::generate_context!())
        .expect("échec du lancement de QuietWave");
}
