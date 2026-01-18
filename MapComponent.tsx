
import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Waypoint, MapStyle } from '../types';
import { RouteOption } from '../services/navigationService';

interface MapComponentProps {
  waypoints: Waypoint[];
  onAddWaypoint: (lat: number, lng: number) => void;
  userLocation: { lat: number; lng: number } | null;
  heading?: number;
  mapStyle?: MapStyle;
  speed?: number;
  followMode?: boolean;
  setFollowMode?: (val: boolean) => void;
  targetLocation?: { lat: number; lng: number; name?: string } | null;
  selectedRoute?: RouteOption | null;
  sunlightMode?: boolean;
}

const MapComponent: React.FC<MapComponentProps> = ({ 
  userLocation, heading = 0, mapStyle = 'TACTICAL', speed = 0,
  followMode = true, setFollowMode, targetLocation, selectedRoute, sunlightMode
}) => {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const targetMarkerRef = useRef<L.Marker | null>(null);
  const navigationLineRef = useRef<L.Polyline | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  const getTileUrl = (style: MapStyle, isSunlight: boolean) => {
    switch (style) {
      case 'HYBRID': return 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}';
      case 'STREETS': return 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
      // Voyager é o estilo natural preferido: mar azul claro, terra nítida
      default: return 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
    }
  };

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    
    // Inicia no Rio de Janeiro se não houver localização
    const startPos: [number, number] = userLocation ? [userLocation.lat, userLocation.lng] : [-22.9519, -43.2105];
    
    mapRef.current = L.map(containerRef.current, { 
      zoomControl: false, 
      attributionControl: false,
      fadeAnimation: true,
      zoomAnimation: true,
      markerZoomAnimation: true
    }).setView(startPos, 14);
    
    mapRef.current.on('dragstart', () => { if (setFollowMode) setFollowMode(false); });
    mapRef.current.on('zoomstart', () => { if (setFollowMode) setFollowMode(false); });
    
    // Força redimensionamento para evitar áreas cinzas
    setTimeout(() => mapRef.current?.invalidateSize(), 300);
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;
    if (tileLayerRef.current) mapRef.current.removeLayer(tileLayerRef.current);
    
    const url = getTileUrl(mapStyle as MapStyle, !!sunlightMode);
    tileLayerRef.current = L.tileLayer(url, {
      className: 'vibrant-sea-tiles',
      opacity: 1.0,
      maxZoom: 19
    }).addTo(mapRef.current);
  }, [mapStyle, sunlightMode]);

  useEffect(() => {
    if (!mapRef.current || !userLocation) return;
    if (followMode) {
      mapRef.current.setView([userLocation.lat, userLocation.lng], mapRef.current.getZoom(), {
        animate: true,
        duration: 1
      });
    }
    
    const boatColor = speed > 10 ? '#fbbf24' : '#22d3ee';
    const boatIcon = L.divIcon({
      className: 'boat-marker-wrapper',
      iconSize: [40, 40],
      iconAnchor: [20, 20],
      html: `
        <div style="transform: rotate(${heading}deg); width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; transition: transform 0.3s ease-out;">
          <svg width="20" height="35" viewBox="0 0 20 35">
            <path d="M10 0L20 12V30L10 35L0 30V12L10 0Z" fill="${boatColor}" stroke="white" stroke-width="2" />
          </svg>
        </div>`
    });
    
    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng([userLocation.lat, userLocation.lng]).setIcon(boatIcon);
    } else {
      userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], { icon: boatIcon, zIndexOffset: 1000 }).addTo(mapRef.current);
    }
  }, [userLocation, heading, speed, followMode]);

  useEffect(() => {
    if (!mapRef.current) return;
    if (!targetLocation) {
      if (targetMarkerRef.current) { mapRef.current.removeLayer(targetMarkerRef.current); targetMarkerRef.current = null; }
      if (navigationLineRef.current) { mapRef.current.removeLayer(navigationLineRef.current); navigationLineRef.current = null; }
      return;
    }

    const targetIcon = L.divIcon({
      className: 'target-paddle-marker',
      html: `
        <div class="animate-bounce" style="width: 40px; height: 40px; display: flex; flex-direction: column; align-items: center;">
          <svg width="30" height="40" viewBox="0 0 30 40" fill="none">
             <path d="M15 0 L15 35" stroke="#8B4513" stroke-width="3" stroke-linecap="round"/>
             <circle cx="15" cy="15" r="10" fill="#E11D48" stroke="white" stroke-width="2" />
          </svg>
        </div>`,
      iconSize: [40, 40],
      iconAnchor: [20, 40]
    });

    if (targetMarkerRef.current) {
      targetMarkerRef.current.setLatLng([targetLocation.lat, targetLocation.lng]).setIcon(targetIcon);
    } else {
      targetMarkerRef.current = L.marker([targetLocation.lat, targetLocation.lng], { icon: targetIcon, zIndexOffset: 500 }).addTo(mapRef.current);
    }

    if (userLocation) {
      const lineCoords = selectedRoute?.points.length ? selectedRoute.points : [[userLocation.lat, userLocation.lng], [targetLocation.lat, targetLocation.lng]];
      if (navigationLineRef.current) {
        navigationLineRef.current.setLatLngs(lineCoords as L.LatLngExpression[]);
      } else {
        navigationLineRef.current = L.polyline(lineCoords as L.LatLngExpression[], { 
          color: '#0284c7', 
          weight: 5, 
          dashArray: '8, 12', 
          opacity: 0.8, 
          className: 'navigation-line-glow'
        }).addTo(mapRef.current);
      }
    }
  }, [targetLocation, userLocation, selectedRoute]);

  return <div ref={containerRef} className="w-full h-full" />;
};

export default MapComponent;
