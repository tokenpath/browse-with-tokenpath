import { KeyRoundIcon } from "lucide-react";
import { useState, type RefObject } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  planTerms,
  type PanelController,
  type PanelSnapshot,
} from "@/controller";

export function AuthPanel({
  controller,
  signInButtonRef,
  keyInputRef,
  snapshot,
}: {
  controller: PanelController;
  signInButtonRef: RefObject<HTMLButtonElement | null>;
  keyInputRef: RefObject<HTMLInputElement | null>;
  snapshot: PanelSnapshot;
}) {
  const [tokenPathKey, setTokenPathKey] = useState("");
  // Nobody is connected while this is on screen, so the subscription has never
  // been read; planTerms falls back to the shipped price for exactly that.
  const { price, grant } = planTerms(snapshot.subscription);

  return (
    <section
      className="auth-panel border-b border-border p-3"
      hidden={snapshot.connected}
      id="auth"
    >
      <div className="mb-3 flex items-start gap-2.5">
        <div className="auth-key-icon mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border">
          <KeyRoundIcon className="size-3.5" />
        </div>
        <div className="min-w-0">
          <div className="text-sm font-semibold">Connect TokenPath</div>
          <p
            className="mt-0.5 text-xs leading-5 text-muted-foreground"
            id="auth-signup-note"
          >
            Sign in or create a free account. Every account gets{" "}
            {TokenPath.FREE_MONTHLY_TOKENS.toLocaleString("en-US")} free tokens
            a month.
          </p>
        </div>
      </div>

      {/*
        Opens the platform sign-in in Chrome's auth window; it closes by itself
        once the browser is connected. No key is shown, copied, or pasted.
      */}
      <Button
        className="w-full"
        disabled={snapshot.authBusy}
        id="auth-sign-in"
        onClick={() => void controller.signIn()}
        ref={signInButtonRef}
        type="button"
      >
        {snapshot.authBusy ? <Spinner /> : "Sign in with TokenPath"}
      </Button>

      {/*
        The announcement lives in the always-mounted live region at the app
        root: this container is hidden whenever the panel is connected, and a
        live region inside a hidden subtree is never announced.
      */}
      <div
        className="mt-2 text-xs text-destructive"
        hidden={!snapshot.authError}
        id="auth-error"
      >
        {snapshot.authError}
      </div>

      <form
        className="mt-3 grid gap-1.5 border-t border-border pt-3"
        id="auth-form"
        onSubmit={async (event) => {
          event.preventDefault();
          const connected = await controller.connect(tokenPathKey);
          if (connected) setTokenPathKey("");
        }}
      >
        <label
          className="text-[0.7rem] leading-4 text-muted-foreground"
          htmlFor="tokenpath-key"
        >
          Or paste an API key
        </label>
        <div className="flex gap-2">
          <Input
            aria-label="TokenPath API key"
            autoComplete="off"
            className="min-w-0 flex-1 font-mono text-xs"
            disabled={snapshot.authBusy}
            id="tokenpath-key"
            onChange={(event) => setTokenPathKey(event.currentTarget.value)}
            placeholder="tpk_live_…"
            ref={keyInputRef}
            spellCheck={false}
            type="password"
            value={tokenPathKey}
          />
          <Button
            disabled={snapshot.authBusy || !tokenPathKey.trim()}
            id="auth-connect"
            size="sm"
            type="submit"
            variant="outline"
          >
            Connect
          </Button>
        </div>
      </form>

      <div className="mt-3 text-[0.7rem] leading-4 text-muted-foreground">
        <div id="auth-plan-note">
          Need more? Pro is {price}/month for {grant} tokens a month.
        </div>
        <div className="mt-1">
          TokenPath receives the website origin, captured page or PDF text, your
          questions, and generated answers.
        </div>
      </div>
    </section>
  );
}
