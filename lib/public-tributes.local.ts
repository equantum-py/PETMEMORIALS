import { db } from "./db";
import { publicTributes, type Tribute } from "./mural";

export function loadPublicTributes() {
  const records=db().prepare(
    "SELECT m.*,a.name AS author FROM memorials m LEFT JOIN accounts a ON m.owner=a.id WHERE m.state='published' AND m.visibility='public'"
  ).all() as Tribute[];
  return publicTributes(records.map(record=>({...record})));
}
