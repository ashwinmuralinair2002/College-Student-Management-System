export interface BranchEntity {
  id: string;
  name: string;
  isActive: boolean;
  nextRollNumber: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface BranchWithStudentCount extends BranchEntity {
  studentCount: number;
}
