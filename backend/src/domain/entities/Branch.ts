export interface BranchEntity {
  id: string;
  name: string;
  isActive: boolean;
  nextRollNumber: number;
  createdAt: Date;
  updatedAt: Date;
}
