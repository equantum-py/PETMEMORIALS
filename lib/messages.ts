import type { Memorial, Message } from "./models";

export function ownsMemorial(pet: Memorial, userId?: string) {
  return Boolean(userId && pet.owner === userId);
}

export function isOwnerMessage(pet: Memorial, message: Message) {
  return message.memorial === pet.id && Boolean(message.authorId && message.authorId === pet.owner);
}

export function validMessageBody(body: string) {
  return body.length >= 3 && body.length <= 1500;
}
