export type Terrain = 'plains' | 'mountains' | 'forest' | 'river';
export type Point = [number, number];

export interface Region {
  id: string;
  name: string;
  terrain: Terrain;
  empire_id: string;
  polygon: Point[];
  anchor: Point;
  label: Point;
  neighbors: string[];
}

export interface Empire {
  id: string;
  name: string;
  color: string;
  treasury: number;
  region_ids: string[];
}

export interface StructureType {
  id: string;
  name: string;
  capacity: number;
  durability: number;
  cost: number;
  description: string;
}

export interface Structure {
  id: string;
  name: string;
  type_id: string;
  empire_id: string;
  region_id: string;
  x: number;
  y: number;
  durability: number;
}

export interface UnitCounts {
  infantry: number;
  cavalry: number;
  ranged: number;
}

export interface Army {
  id: string;
  name: string;
  empire_id: string;
  region_id: string;
  structure_id: string | null;
  units: UnitCounts;
  total: number;
  formation_id: string;
  x: number;
  y: number;
  status: 'idle' | 'moving';
  destination_region_id: string | null;
  destination: Point | null;
  progress: number | null;
}

export interface Described {
  id: string;
  name: string;
  description: string;
}

export interface Decor {
  rivers: { id: string; points: Point[] }[];
  glyphs: { kind: 'tree' | 'peak'; x: number; y: number; s: number }[];
}

export interface World {
  map: { width: number; height: number };
  tick: number;
  move_speed: number;
  regions: Region[];
  empires: Empire[];
  structure_types: StructureType[];
  structures: Structure[];
  armies: Army[];
  unit_types: Described[];
  formations: Described[];
  events: GameEvent[];
  decor: Decor;
}

export type Selection =
  | { kind: 'region'; id: string }
  | { kind: 'structure'; id: string }
  | { kind: 'army'; id: string };

export interface GameEvent {
  tick: number;
  text: string;
}
