export type MemoryUser = {
  _id: string;
  email: string;
  name: string;
  passwordHash: string;
  role: string;
};

const byId = new Map<string, MemoryUser>();
const byEmail = new Map<string, MemoryUser>();

function newId() {
  return "mem_" + Date.now() + "_" + Math.random().toString(36).slice(2, 11);
}

export async function memoryCreate(data: {
  name: string;
  email: string;
  passwordHash: string;
  role?: string;
}): Promise<MemoryUser> {
  const email = (data.email || "").toLowerCase().trim();
  if (byEmail.has(email)) throw new Error("Email already registered");
  const user: MemoryUser = {
    _id: newId(),
    email,
    name: data.name,
    passwordHash: data.passwordHash,
    role: data.role || "buyer"
  };
  byId.set(user._id, user);
  byEmail.set(user.email, user);
  return user;
}

export function memoryFindByEmail(email: string): MemoryUser | null {
  return byEmail.get((email || "").toLowerCase().trim()) ?? null;
}

export function memoryFindById(id: string): MemoryUser | null {
  return byId.get(id) ?? null;
}
