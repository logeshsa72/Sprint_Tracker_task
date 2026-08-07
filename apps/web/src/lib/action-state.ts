export interface ActionResult {
  success: boolean;
  errors?: string[];
  fieldErrors?: Record<string, string>;
}

export const initialActionResult: ActionResult = { success: false };