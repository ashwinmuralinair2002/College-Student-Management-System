export interface Branch {
  id: string;
  name: string;
  isActive: boolean;
  studentCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface BranchesListResponse {
  success: boolean;
  data: {
    branches: Branch[];
  };
}

export interface BranchResponse {
  success: boolean;
  data: {
    branch: Branch;
  };
}
