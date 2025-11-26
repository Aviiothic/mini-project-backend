import { PartialType } from '@nestjs/mapped-types';
import { CreateClientDto } from './create-client.dto';
import { IsNotEmpty } from 'class-validator';

export class UpdateClientDto extends PartialType(CreateClientDto) {

}

/**
 * ⚠️ Notes for Update Logic ⚠️
 *
 * - ID must always come from URL params (not DTO)
 *   → prevents users from modifying the primary key
 *   → DTO should only contain editable fields
 *
 * - We use `find → merge → save` instead of `update()` because:
 *   ✔ Runs class-validator validations
 *   ✔ Triggers lifecycle hooks (@BeforeUpdate)
 *   ✔ Preserves existing fields when DTO is partial
 *   ✔ Maintains relations & default columns
 *   ✔ Returns the updated entity
 *
 * - `update()` bypasses validation, hooks, and may overwrite fields with null/undefined
 *
 * 🧠 Summary: Safe partial update = find + merge + save
 */

