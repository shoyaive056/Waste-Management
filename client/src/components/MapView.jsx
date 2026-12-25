import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { useNavigate } from 'react-router-dom';
import { PRIORITY_COLOR } from './ui';

const CONAKRY = [9.5370, -13.6785];

export default function MapView({ markers = [], picked, onPick, height = 380, detailBase }) {
  const el = useRef(null);
  const map = useRef(null);
  const layer = useRef(null);
  const pin = useRef(null);
  const nav = useNavigate();

  useEffect(() => {
    map.current = L.map(el.current, { zoomControl: true }).setView(
      picked ? [picked.lat, picked.lng] : CONAKRY,
      12
    );

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(map.current);

    layer.current = L.layerGroup().addTo(map.current);

    if (onPick) {
      map.current.on('click', (e) => {
        onPick({ lat: +e.latlng.lat.toFixed(6), lng: +e.latlng.lng.toFixed(6) });
      });
    }

    return () => {
      map.current?.remove();
    };
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    if (!layer.current) return;
    layer.current.clearLayers();

    markers.forEach((m) => {
      const color = PRIORITY_COLOR[m.priority] || '#10B981';
      const mk = L.circleMarker([m.lat, m.lng], {
        radius: 8,
        color: '#0B0F0E',
        weight: 2,
        fillColor: color,
        fillOpacity: 0.95,
      }).addTo(layer.current);

      const box = document.createElement('div');
      box.style.cssText = 'min-width:190px; font-family:Inter, sans-serif; color:#F3F7F4;';

      const idEl = document.createElement('div');
      idEl.textContent = m.id;
      idEl.style.cssText =
        'font-size:12px; font-weight:700; font-family:JetBrains Mono, monospace; color:#F3F7F4; margin-bottom:2px;';
      box.appendChild(idEl);

      const catEl = document.createElement('div');
      catEl.textContent = m.categoryName || 'General Waste';
      catEl.style.cssText = 'font-size:11px; font-weight:600; color:#34D399; margin-bottom:6px;';
      box.appendChild(catEl);

      const addRow = (label, value, valueColor = '#F3F7F4') => {
        const row = document.createElement('div');
        row.style.cssText = 'font-size:11px; color:#9CAFA4; margin-bottom:3px; line-height:1.35;';
        const strong = document.createElement('strong');
        strong.textContent = `${label}: `;
        strong.style.color = '#9CAFA4';
        const val = document.createElement('span');
        val.textContent = value;
        val.style.cssText = `color:${valueColor}; font-weight:500;`;
        row.appendChild(strong);
        row.appendChild(val);
        box.appendChild(row);
      };

      addRow('Priority', m.priority, color);
      addRow('Status', m.status);
      addRow('Location', m.address);

      const dateEl = document.createElement('div');
      dateEl.textContent = `Reported: ${new Date(m.createdAt).toLocaleDateString('en-GB')}`;
      dateEl.style.cssText = 'font-size:10px; color:#9CAFA4; opacity:0.8; margin-top:4px;';
      box.appendChild(dateEl);

      if (detailBase) {
        const b = document.createElement('button');
        b.textContent = 'View Incident Details →';
        b.style.cssText =
          'margin-top:9px; display:block; width:100%; text-align:center; background:#10B981; color:#051B12; font-size:11px; font-weight:600; padding:6px 10px; border-radius:6px; border:none; cursor:pointer;';
        b.onclick = () => nav(`${detailBase}/${m.id}`);
        box.appendChild(b);
      }

      mk.bindPopup(box);
    });

    if (markers.length && !picked && map.current) {
      map.current.fitBounds(
        markers.map((m) => [m.lat, m.lng]),
        { padding: [35, 35], maxZoom: 14 }
      );
    }
  }, [markers, picked, detailBase, nav]);

  useEffect(() => {
    pin.current?.remove();
    if (picked && map.current) {
      pin.current = L.circleMarker([picked.lat, picked.lng], {
        radius: 10,
        color: '#F3F7F4',
        weight: 2.5,
        fillColor: '#10B981',
        fillOpacity: 1,
      }).addTo(map.current);
      map.current.setView([picked.lat, picked.lng], Math.max(map.current.getZoom(), 14));
    }
  }, [picked]);

  return (
    <div
      ref={el}
      style={{ height }}
      className="z-0 w-full overflow-hidden rounded-xl border border-[#26352D]"
      role="region"
      aria-label="Geospatial operations map"
    />
  );
}
