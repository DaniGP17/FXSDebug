export interface BagSummary {
  id: string;
  isExpired: boolean;
  keyCount: number;
}

export interface Target {
  id: number;
  bagCount: number;
}

export interface Prefix {
  prefix: string;
  useParentTargets: boolean;
}

export interface ClientInfo {
  netId: number;
  currentRate: number;
  burstCount: number;
  droppedUpdates: number;
  lastDroppedBag: string;
  secondsSinceLastDrop: number;
  recentBags: string[];
}

export interface StateBagsSnapshot {
  totalBags: number;
  activeBags: number;
  expiredBags: number;
  targetCount: number;
  preCreatedBags: number;
  erasureListCount: number;
  preCreatePrefixCount: number;
  droppedUpdatesTotal: number;
  clientsWithDrops: number;
  bags: BagSummary[];
  targets: Target[];
  prefixes: Prefix[];
  clients: ClientInfo[];
}

export interface BagDetail {
  id: string;
  isExpired: boolean;
  useParentTargets: boolean;
  replicationEnabled: boolean;
  owningPeer: number | null;
  routingTargets: number[];
  storedData: Record<string, unknown>;
  queuedData: Record<string, unknown>;
}
