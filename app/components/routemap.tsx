"use client";

import { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

import type { ResolvedRouteData } from "@/app/components/RouteEstimator";
import type { RouteChargerHub } from "@/app/api/chargers/route";

interface RouteMapProps {
  route: ResolvedRouteData;
  hubs: RouteChargerHub[];
  selectedHubId: string | null;
  onSelectHub?: (hub: RouteChargerHub) => void;
}

type MapTheme = "dark" | "light" | "satellite";

const SATELLITE_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    "esri-satellite": {
      type: "raster",
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      attribution: "Tiles © Esri — Source: Esri, Maxar, Earthstar Geographics",
    },
  },
  layers: [
    {
      id: "esri-satellite-layer",
      type: "raster",
      source: "esri-satellite",
      minzoom: 0,
      maxzoom: 19,
    },
  ],
};

function getMapStyle(
  theme: MapTheme
): string | maplibregl.StyleSpecification {
  if (theme === "light") return "https://tiles.openfreemap.org/styles/liberty";
  if (theme === "satellite") return SATELLITE_STYLE;
  return "https://tiles.openfreemap.org/styles/dark";
}

export default function RouteMap({
  route,
  hubs,
  selectedHubId,
  onSelectHub,
}: RouteMapProps) {
  const [mapTheme, setMapTheme] = useState<MapTheme>("dark");
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  const selectedHub = hubs.find((h) => h.id === selectedHubId) ?? null;

  // Build universal navigation links (including selected charger as waypoint)
  const originCoord = `${route.origin.lat},${route.origin.lng}`;
  const destCoord = `${route.destination.lat},${route.destination.lng}`;
  const waypointCoord = selectedHub
    ? `${selectedHub.lat},${selectedHub.lng}`
    : null;

  const googleMapsUrl = waypointCoord
    ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(originCoord)}&destination=${encodeURIComponent(destCoord)}&waypoints=${encodeURIComponent(waypointCoord)}&travelmode=driving`
    : `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(originCoord)}&destination=${encodeURIComponent(destCoord)}&travelmode=driving`;

  const appleMapsUrl = waypointCoord
    ? `https://maps.apple.com/?saddr=${encodeURIComponent(originCoord)}&daddr=${encodeURIComponent(`${waypointCoord}+to:${destCoord}`)}&dirflg=d`
    : `https://maps.apple.com/?saddr=${encodeURIComponent(originCoord)}&daddr=${encodeURIComponent(destCoord)}&dirflg=d`;

  const wazeUrl = waypointCoord
    ? `https://waze.com/ul?ll=${encodeURIComponent(waypointCoord)}&navigate=yes`
    : `https://waze.com/ul?ll=${encodeURIComponent(destCoord)}&navigate=yes`;

  // Initialize map & draw route polyline whenever `route` or `mapTheme` changes
  useEffect(() => {
    if (!containerRef.current) return;

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    maplibregl.setWorkerUrl("/maplibre-gl-worker.mjs");

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: getMapStyle(mapTheme),
      center: [
        (route.origin.lng + route.destination.lng) / 2,
        (route.origin.lat + route.destination.lat) / 2,
      ],
      zoom: 6,
      attributionControl: false,
    });

    map.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      "top-right"
    );
    map.addControl(
      new maplibregl.AttributionControl({ compact: true }),
      "bottom-right"
    );

    const isLight = mapTheme === "light";

    map.on("load", () => {
      if (route.geometry && route.geometry.coordinates.length > 0) {
        map.addSource("gridmiles-route", {
          type: "geojson",
          data: {
            type: "Feature",
            properties: {},
            geometry: route.geometry,
          },
        });

        map.addLayer({
          id: "gridmiles-route-glow",
          type: "line",
          source: "gridmiles-route",
          layout: {
            "line-join": "round",
            "line-cap": "round",
          },
          paint: {
            "line-color": isLight ? "#0e7490" : "#06b6d4",
            "line-width": isLight ? 8 : 10,
            "line-opacity": isLight ? 0.35 : 0.3,
          },
        });

        map.addLayer({
          id: "gridmiles-route-line",
          type: "line",
          source: "gridmiles-route",
          layout: {
            "line-join": "round",
            "line-cap": "round",
          },
          paint: {
            "line-color": isLight ? "#0284c7" : "#22d3ee",
            "line-width": 4.5,
            "line-opacity": 0.95,
          },
        });

        const bounds = new maplibregl.LngLatBounds();
        for (const [lng, lat] of route.geometry.coordinates) {
          bounds.extend([lng, lat]);
        }
        map.fitBounds(bounds, {
          padding: { top: 55, bottom: 55, left: 55, right: 55 },
          maxZoom: 12,
          duration: 500,
        });
      }

      // Origin Marker (Cyan)
      const originEl = document.createElement("div");
      originEl.style.zIndex = "5";
      originEl.className =
        "flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-cyan-500 text-xs font-extrabold text-black shadow-lg";
      originEl.textContent = "A";

      new maplibregl.Marker({ element: originEl })
        .setLngLat([route.origin.lng, route.origin.lat])
        .setPopup(
          new maplibregl.Popup({ offset: 14, closeButton: false }).setHTML(
            `<div style="color:#0f172a;font-size:12px;font-weight:700;">Start: ${route.origin.label}</div>`
          )
        )
        .addTo(map);

      // Destination Marker (Emerald)
      const destEl = document.createElement("div");
      destEl.style.zIndex = "5";
      destEl.className =
        "flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-emerald-400 text-xs font-extrabold text-black shadow-lg";
      destEl.textContent = "B";

      new maplibregl.Marker({ element: destEl })
        .setLngLat([route.destination.lng, route.destination.lat])
        .setPopup(
          new maplibregl.Popup({ offset: 14, closeButton: false }).setHTML(
            `<div style="color:#0f172a;font-size:12px;font-weight:700;">Destination: ${route.destination.label}</div>`
          )
        )
        .addTo(map);

      renderHubMarkers(map, hubs, selectedHubId, onSelectHub);
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route, mapTheme]);

  // Update Rapid Charger Markers whenever `hubs` or `selectedHubId` changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.loaded()) return;
    renderHubMarkers(map, hubs, selectedHubId, onSelectHub);
  }, [hubs, selectedHubId, onSelectHub]);

  function renderHubMarkers(
    map: maplibregl.Map,
    hubList: RouteChargerHub[],
    activeHubId: string | null,
    selectCallback?: (hub: RouteChargerHub) => void
  ) {
    for (const marker of markersRef.current) {
      marker.remove();
    }
    markersRef.current = [];

    for (const hub of hubList) {
      const isSelected = hub.id === activeHubId;

      const el = document.createElement("button");
      el.type = "button";
      el.title = `${hub.name} (${hub.maxPowerKw} kW)`;
      // Keep marker z-index below popup z-index (50) so popups always float above pins
      el.style.zIndex = isSelected ? "20" : "10";
      el.className = `flex cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold shadow-md transition-transform hover:scale-110 ${
        isSelected
          ? "border-white bg-emerald-400 text-black scale-110"
          : "border-amber-300/80 bg-slate-950/95 text-amber-300"
      }`;
      el.textContent = `⚡ ${hub.maxPowerKw}kW`;

      el.addEventListener("click", (e) => {
        e.stopPropagation();
        selectCallback?.(hub);
      });

      const popupHtml = `
        <div style="color:#0f172a;font-size:12px;line-height:1.35;max-width:220px;">
          <div style="font-weight:800;">${hub.name}</div>
          <div style="color:#334155;font-size:11px;">${hub.operator} • ${hub.maxPowerKw} kW (${hub.totalPoints} pts)</div>
          ${
            hub.estimatedRatePence !== null
              ? `<div style="margin-top:3px;font-weight:700;color:#047857;">Est. ~${hub.estimatedRatePence}p/kWh</div>`
              : ""
          }
        </div>
      `;

      const popup = new maplibregl.Popup({
        offset: 16,
        closeButton: false,
      }).setHTML(popupHtml);

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([hub.lng, hub.lat])
        .setPopup(popup)
        .addTo(map);

      if (isSelected) {
        marker.togglePopup();
        const popupEl = popup.getElement();
        if (popupEl) {
          popupEl.style.zIndex = "50";
        }
      }

      markersRef.current.push(marker);
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
      {/* Top Map Legend & Theme Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-900/90 px-4 py-2 text-xs text-slate-400">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-cyan-400" />
            <span>Start (A)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span>Destination (B)</span>
          </span>
          {hubs.length > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span>Rapid Hubs (Click pin to apply rate)</span>
            </span>
          )}
        </div>

        {/* Dark / Light / Satellite Toggle */}
        <div className="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-0.5 text-[11px]">
          <button
            type="button"
            onClick={() => setMapTheme("dark")}
            className={`cursor-pointer rounded-md px-2 py-0.5 font-medium transition ${
              mapTheme === "dark"
                ? "bg-slate-800 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            🌙 Dark
          </button>
          <button
            type="button"
            onClick={() => setMapTheme("light")}
            className={`cursor-pointer rounded-md px-2 py-0.5 font-medium transition ${
              mapTheme === "light"
                ? "bg-cyan-500 font-semibold text-black"
                : "text-slate-400 hover:text-white"
            }`}
          >
            ☀️ Light
          </button>
          <button
            type="button"
            onClick={() => setMapTheme("satellite")}
            className={`cursor-pointer rounded-md px-2 py-0.5 font-medium transition ${
              mapTheme === "satellite"
                ? "bg-emerald-500 font-semibold text-black"
                : "text-slate-400 hover:text-white"
            }`}
          >
            🛰️ Satellite
          </button>
        </div>
      </div>

      {/* Map Canvas */}
      <div ref={containerRef} className="h-[340px] w-full sm:h-[380px]" />

      {/* Open in Navigation App Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 bg-slate-900/95 px-4 py-2.5 text-xs">
        <span className="text-slate-400">
          {selectedHub ? (
            <>
              🧭 Send route via{" "}
              <strong className="text-emerald-300">{selectedHub.name}</strong>{" "}
              to:
            </>
          ) : (
            <>🧭 Load route into your navigation app:</>
          )}
        </span>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 font-semibold text-slate-200 transition hover:border-cyan-400 hover:text-white"
          >
            Google Maps ↗
          </a>
          <a
            href={appleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 font-semibold text-slate-200 transition hover:border-cyan-400 hover:text-white"
          >
            Apple Maps ↗
          </a>
          <a
            href={wazeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 font-semibold text-slate-200 transition hover:border-cyan-400 hover:text-white"
          >
            {selectedHub ? "Waze (to Charger) ↗" : "Waze ↗"}
          </a>
        </div>
      </div>
    </div>
  );
}
