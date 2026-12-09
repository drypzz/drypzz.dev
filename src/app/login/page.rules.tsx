"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  OAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
  type UserCredential,
} from "firebase/auth";

import { auth } from "@/app/database/config";
import { createSession } from "@/app/actions/auth";
import { showNotify } from "@/app/utils/notify";

interface DiscordProfile {
  avatar: string;
  banner: string;
  guildTag: string;
  guildBadge: string;
}

const EMPTY_DISCORD: DiscordProfile = {
  avatar: "",
  banner: "",
  guildTag: "",
  guildBadge: "",
};

const getCachedDiscordProfile = (email?: string | null): DiscordProfile => {
  if (typeof window === "undefined") return EMPTY_DISCORD;

  try {
    const raw = localStorage.getItem("admin_session");
    if (!raw) return EMPTY_DISCORD;

    const cached = JSON.parse(raw);
    if (email && cached.email && cached.email !== email) {
      return EMPTY_DISCORD;
    }

    return {
      avatar: cached.avatar || "",
      banner: cached.banner || "",
      guildTag: cached.guildTag || "",
      guildBadge: cached.guildBadge || "",
    };
  } catch {
    return EMPTY_DISCORD;
  }
};

const extractOAuthAccessToken = (credential?: UserCredential | null): string | undefined => {
  if (!credential) return undefined;

  const oauthCredential = OAuthProvider.credentialFromResult(credential);
  if (oauthCredential?.accessToken) return oauthCredential.accessToken;

  const internalResponse = (
    credential as unknown as { _tokenResponse?: { oauthAccessToken?: string } }
  )?._tokenResponse;

  return internalResponse?.oauthAccessToken;
};

const useLogin = () => {
  const router = useRouter();
  const successProcessed = useRef(false);
  const popupInProgress = useRef(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  const fetchDiscordProfile = async (accessToken: string): Promise<DiscordProfile> => {
    const profile = { ...EMPTY_DISCORD };

    try {
      const response = await fetch("https://discord.com/api/v10/users/@me", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (!response.ok) return profile;

      const data = await response.json();

      if (data.avatar) {
        const format = data.avatar.startsWith("a_") ? "gif" : "png";
        profile.avatar = `https://cdn.discordapp.com/avatars/${data.id}/${data.avatar}.${format}?size=512`;
      }

      if (data.banner) {
        const format = data.banner.startsWith("a_") ? "gif" : "png";
        profile.banner = `https://cdn.discordapp.com/banners/${data.id}/${data.banner}.${format}?size=1024`;
      } else if (typeof data.accent_color === "number") {
        profile.banner = `#${data.accent_color.toString(16).padStart(6, "0")}`;
      }

      const guild = data.primary_guild || data.clan;
      if (guild) {
        if (guild.tag) profile.guildTag = guild.tag;
        if (guild.badge && guild.identity_guild_id) {
          profile.guildBadge = `https://cdn.discordapp.com/clan-badges/${guild.identity_guild_id}/${guild.badge}.png`;
        }
      }
    } catch {
      // Enriquecimento visual do Discord não deve bloquear o login.
    }

    return profile;
  };

  const processUserAndRedirect = useCallback(
    async (user: User, credential?: UserCredential | null) => {
      if (successProcessed.current) return;
      successProcessed.current = true;
      setLoading(true);
      setStatus("Validando sessão segura");

      try {
        const token = await user.getIdToken();
        const result = await createSession(token);

        if (!result.ok) {
          const message =
            result.error === "not_allowed"
              ? "Você não tem permissão de acesso."
              : result.error === "config"
                ? "Sessão do servidor não configurada. Avise o administrador."
                : result.error === "invalid_token"
                  ? "Sessão inválida. Entre novamente."
                  : "Serviço de autenticação indisponível. Tente novamente.";

          console.error("[login] session rejected:", result.error);
          showNotify("error", message);
          await signOut(auth);
          setStatus("");
          successProcessed.current = false;
          return;
        }

        setStatus("Carregando perfil");

        const accessToken = extractOAuthAccessToken(credential);
        const discordProfile = accessToken
          ? await fetchDiscordProfile(accessToken)
          : getCachedDiscordProfile(user.email);

        let avatar = discordProfile.avatar || user.photoURL || "/me.jpg";
        if (!discordProfile.avatar && avatar.includes("/a_")) {
          avatar = avatar.replace(".png", ".gif").replace(".jpg", ".gif");
        }

        localStorage.setItem(
          "admin_session",
          JSON.stringify({
            avatar,
            name: user.displayName || "Admin",
            email: user.email || "",
            role: result.role,
            banner: discordProfile.banner,
            guildTag: discordProfile.guildTag,
            guildBadge: discordProfile.guildBadge,
          })
        );

        showNotify(
          "success",
          `Bem-vindo, ${result.role === "super" ? "Super Admin" : "Moderador"}!`
        );

        setStatus("Abrindo painel");

        const next = new URLSearchParams(window.location.search).get("next");
        const destination = next?.startsWith("/dashboard") ? next : "/dashboard";
        router.replace(destination);
      } catch (error) {
        console.error("[login] session failed", error);
        showNotify("error", "Erro ao iniciar sessão.");
        await signOut(auth);
        setStatus("");
        successProcessed.current = false;
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  const handleLogin = async () => {
    if (!email || !password) {
      showNotify("error", "Preencha e-mail e senha.");
      return;
    }

    setLoading(true);
    setStatus("Validando credenciais");

    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch {
      showNotify("error", "Credenciais inválidas.");
      setStatus("");
      setLoading(false);
    }
  };

  const handleDiscordLogin = async () => {
    setLoading(true);
    setStatus("Conectando ao Discord");
    popupInProgress.current = true;

    const provider = new OAuthProvider("oidc.discord");
    provider.addScope("identify");
    provider.addScope("email");

    try {
      const result = await signInWithPopup(auth, provider);
      await processUserAndRedirect(result.user, result);
    } catch (error) {
      const code = (error as { code?: string }).code;

      if (code === "auth/popup-closed-by-user") {
        showNotify("info", "Login cancelado.");
      } else if (code !== "auth/cancelled-popup-request") {
        showNotify("error", "Erro ao conectar com Discord.");
      }

      setStatus("");
      setLoading(false);
    } finally {
      popupInProgress.current = false;
    }
  };

  useEffect(() => {
    const safety = window.setTimeout(() => setChecking(false), 6000);

    const unsubscribe = auth.onAuthStateChanged((user) => {
      window.clearTimeout(safety);

      if (!user) {
        setChecking(false);
        return;
      }

      // Evita antecipar o fluxo enquanto o signInWithPopup ainda está obtendo o credential.
      if (popupInProgress.current) return;

      void processUserAndRedirect(user);
    });

    return () => {
      window.clearTimeout(safety);
      unsubscribe();
    };
  }, [processUserAndRedirect]);

  return {
    email,
    setEmail,
    password,
    setPassword,
    handleLogin,
    handleDiscordLogin,
    loading,
    checking,
    status,
  };
};

export default useLogin;