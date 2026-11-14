"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LoginForm } from "./login-form";
import { RegisterForm } from "./register-form";

const triggerClass =
  "h-11 flex-1 rounded-none rounded-t-lg font-mono text-base font-bold text-dreamy-sky/70 hover:text-white data-active:bg-twilight-indigo data-active:text-lotus-pink dark:data-active:bg-twilight-indigo";

export function AuthTabs() {
  return (
    <Tabs defaultValue="register" className="gap-0">
      <TabsList className="h-auto w-full gap-0 rounded-none bg-transparent p-0">
        <TabsTrigger value="register" className={triggerClass}>
          register.ts
        </TabsTrigger>
        <TabsTrigger value="login" className={triggerClass}>
          login.ts
        </TabsTrigger>
      </TabsList>
      <div className="bg-twilight-indigo px-6 pt-6 pb-8">
        <TabsContent value="register">
          <RegisterForm />
        </TabsContent>
        <TabsContent value="login">
          <LoginForm />
        </TabsContent>
      </div>
    </Tabs>
  );
}
