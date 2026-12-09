export interface Branch {
  id: string;
  name: string;
  isActive: boolean;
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
