export interface MoveRecord {
  san: string;
  from: string;
  to: string;
  promotion?: 'q' | 'r' | 'b' | 'n';
}

export type BoardOrientation = 'white' | 'black';
