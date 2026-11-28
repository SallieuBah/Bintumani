import type { Repo } from "../types";
import { supabaseConfigured } from "../supabase/server";
import { demoRepo } from "./demo";
import { supabaseRepo } from "./supabase";

export const repo = (): Repo => (supabaseConfigured() ? supabaseRepo() : demoRepo());
