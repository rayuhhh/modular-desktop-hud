import { register} from '@tauri-apps/plugin-global-shortcut';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { HudWidget } from './types';
import { weatherWidget } from './widgets/weather';
import { btcWidget } from './widgets/btc';
// import { cacheDir } from '@tauri-apps/api/path';


let isLocked = false;

async function setupHudControls() {
  try {
    const appWindow = getCurrentWindow();
    await register('CommandOrControl+Shift+H', async(event) => {
      if (event.state === 'Pressed') {
        isLocked = !isLocked;
        await appWindow.setIgnoreCursorEvents(isLocked);
        console.log('HUD Locked:', isLocked);
      }
    });
  } catch (err) {
    console.warn('HUD shortuts unavailable:', err);
  }
  
}

const activeWidgets: HudWidget[] = [weatherWidget, btcWidget];

async function mountWidgets() {
  const container = document.getElementById("hud-container");

  if (!container) {
    return; 
  }
  container.innerHTML="";


  for (const widget of activeWidgets) {
    const card = document.createElement("div");
    const update = async () => {
      card.innerHTML = await widget.fetchData();
    };

    card.className = "hud-card";
    card.id = widget.id;
    card.setAttribute("data-tauri-drag-region", "");
    container.appendChild(card); 
    await update();
    setInterval(update, widget.refreshIntervalMs);
  }
}

setupHudControls();
mountWidgets();
