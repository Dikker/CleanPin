import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { TrashPost } from '../types';

// Fix for default marker icon
const DefaultIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface MapComponentProps {
  posts: TrashPost[];
  onLocationSelect: (lat: number, lng: number) => void;
  selectedLocation: [number, number] | null;
  targetLocation?: [number, number] | null;
}

function LocationPicker({ onSelect }: { onSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function ChangeView({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 14);
  }, [center, map]);
  return null;
}

export default function MapComponent({ posts, onLocationSelect, selectedLocation, targetLocation }: MapComponentProps) {
  const [userLocation, setUserLocation] = useState<[number, number]>([12.8797, 121.7740]); // Default to PH center

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        setUserLocation([position.coords.latitude, position.coords.longitude]);
      });
    }
  }, []);

  return (
    <MapContainer 
      center={userLocation} 
      zoom={6} 
      className="h-full w-full rounded-xl overflow-hidden shadow-inner border border-neutral-200"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      {targetLocation && <ChangeView center={targetLocation} />}
      
      {posts.map((post) => (
        <Marker key={post.id} position={[post.lat, post.lng]}>
          <Popup>
            <div className="p-1 max-w-[200px]">
              <img 
                src={post.imageUrl || `https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?q=80&w=400&h=300&auto=format&fit=crop`} 
                alt="Trash location" 
                className="w-full h-24 object-cover rounded mb-2" 
                referrerPolicy="no-referrer"
              />
              <p className="text-sm font-medium">{post.description}</p>
              <div className="mt-2 text-[10px] text-neutral-500 uppercase tracking-wider flex justify-between">
                <span>By {post.userName}</span>
                <span>{new Date(post.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </Popup>
        </Marker>
      ))}

      {selectedLocation && (
        <Marker position={selectedLocation}>
          <Popup>Selected Location</Popup>
        </Marker>
      )}

      <LocationPicker onSelect={onLocationSelect} />
    </MapContainer>
  );
}
