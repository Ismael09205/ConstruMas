// Branded strings: zero runtime cost, but the compiler refuses to mix
// a ListingId with a UserId even though both are UUID strings.
type Brand<Value, Name extends string> = Value & { readonly __brand: Name };

export type UserId = Brand<string, 'UserId'>;
export type ListingId = Brand<string, 'ListingId'>;
export type ConversationId = Brand<string, 'ConversationId'>;
export type MessageId = Brand<string, 'MessageId'>;

export type Unsubscribe = () => void;
