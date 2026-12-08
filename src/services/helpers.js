import { DomainError } from '../models/enums.js';

export function findOrThrow(list, key, id, label) {
  const found = list.find((x) => x[key] === id);
  if (!found) throw new DomainError(`${label} not found.`);
  return found;
}

/** Replace the plain record that has the same key with the serialized model. */
export function writeBack(list, key, model) {
  const json = model.toJSON();
  const idx = list.findIndex((x) => x[key] === json[key]);
  if (idx === -1) list.push(json);
  else list[idx] = json;
  return json;
}
