import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { Widget } from './Widget';
import { Settings } from './Settings';
import { Overlay } from './Overlay';
import { DetailPanel } from './DetailPanel';
import { LocalePicker } from './LocalePicker';
// Paquetes del DS (entran por los @import del principio de styles.css) → estilos propios → capa de tema de Quorb (src/theme/).
import './styles.css';
import './theme/theme.css';
import './theme/scale.css';

// Una sola build de frontend; cada ventana pinta su vista según su label.
const label = getCurrentWindow().label;
document.documentElement.dataset.window = label;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {label === 'locale' ? (
      <LocalePicker />
    ) : label === 'settings' ? (
      <Settings />
    ) : label === 'overlay' ? (
      <Overlay />
    ) : label === 'detail' ? (
      <DetailPanel />
    ) : (
      <Widget />
    )}
  </StrictMode>,
);
