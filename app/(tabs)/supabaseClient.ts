// import { REACT_APP_SUPABASE_ANON_KEY, REACT_APP_SUPABASE_URL } from '@env';
import { createClient } from "@supabase/supabase-js";
console.log("HELLO")
console.log(process.env.EXPO_PUBLIC_REACT_APP_SUPABASE_URL)
export const supabase = createClient(process.env.EXPO_PUBLIC_REACT_APP_SUPABASE_URL!, process.env.EXPO_PUBLIC_REACT_APP_SUPABASE_ANON_KEY!);



// const supabaseUrl = process.env.REACT_APP_SUPABASE_URL!;
// const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY!;


// if (!supabaseUrl || !supabaseKey) {
//   throw new Error("Missing Supabase environment variables");
// }

// export const supabase = createClient(supabaseUrl, supabaseKey);