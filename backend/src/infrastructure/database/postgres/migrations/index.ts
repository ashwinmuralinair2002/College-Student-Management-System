import { migration001AddRegistrationStatusAndRefreshTokens } from './001_add_registration_status_and_refresh_tokens.js';
import { migration002CreateBranchesTable } from './002_create_branches_table.js';
import { migration003AddStudentsAndBranchRollCounter } from './003_add_students_and_branch_roll_counter.js';
import { migration004AddDeletedStatusAndStudentSuspensionFields } from './004_add_deleted_status_and_student_suspension_fields.js';
import { migration005AddUniquePhoneConstraint } from './005_add_unique_phone_constraint.js';
import type { PostgresMigration } from './MigrationRunner.js';

export const postgresMigrations: PostgresMigration[] = [
  migration001AddRegistrationStatusAndRefreshTokens,
  migration002CreateBranchesTable,
  migration003AddStudentsAndBranchRollCounter,
  migration004AddDeletedStatusAndStudentSuspensionFields,
  migration005AddUniquePhoneConstraint,
];
