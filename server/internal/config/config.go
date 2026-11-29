// Package config reads the server configuration from environment variables.
package config

import (
	"fmt"
	"os"
	"strings"
)

// OIDCProvider holds the OAuth client of one identity provider. An empty ClientID disables it.
type OIDCProvider struct {
	ClientID     string
	ClientSecret string
}

// Config is the complete server configuration.
type Config struct {
	// ListenAddr is the TCP address of the HTTP server, e.g. ":8080".
	ListenAddr string
	// DataDir holds the blob folder, the daily database backups and, without DatabaseURL, the
	// SQLite file.
	DataDir string
	// DatabaseURL selects Postgres (e.g. postgres://user:pass@db/notenfeder); empty uses SQLite.
	DatabaseURL string
	// AppOrigins are the origins allowed by CORS and WebAuthn.
	AppOrigins []string
	// RPID is the WebAuthn relying party id.
	RPID string
	// DevAuth enables POST /auth/dev/login for tests. Never set it in production.
	DevAuth bool
	// TrustForwardedFor takes the client IP for rate limits from the last X-Forwarded-For
	// entry. Set it when the server runs behind a proxy such as Tailscale Funnel.
	TrustForwardedFor bool
	Microsoft         OIDCProvider
	Google            OIDCProvider
}

// Defaults for local development and the production setup.
const (
	defaultListenAddr = ":8080"
	defaultDataDir    = "./data"
	defaultOrigins    = "https://tablegrade.pages.dev,https://dev.tablegrade.pages.dev"
	defaultRPID       = "tablegrade.pages.dev"
)

// Load reads the configuration via getenv (os.Getenv in production, a map in tests).
func Load(getenv func(string) string) (Config, error) {
	get := func(key, fallback string) string {
		if v := strings.TrimSpace(getenv(key)); v != "" {
			return v
		}
		return fallback
	}
	cfg := Config{
		ListenAddr:        get("LISTEN_ADDR", defaultListenAddr),
		DataDir:           get("DATA_DIR", defaultDataDir),
		DatabaseURL:       get("DATABASE_URL", ""),
		RPID:              get("RP_ID", defaultRPID),
		DevAuth:           get("DEV_AUTH", "") == "1",
		TrustForwardedFor: get("TRUST_FORWARDED_FOR", "") == "1",
		Microsoft: OIDCProvider{
			ClientID:     get("OIDC_MICROSOFT_CLIENT_ID", ""),
			ClientSecret: get("OIDC_MICROSOFT_CLIENT_SECRET", ""),
		},
		Google: OIDCProvider{
			ClientID:     get("OIDC_GOOGLE_CLIENT_ID", ""),
			ClientSecret: get("OIDC_GOOGLE_CLIENT_SECRET", ""),
		},
	}
	for _, origin := range strings.Split(get("APP_ORIGINS", defaultOrigins), ",") {
		origin = strings.TrimRight(strings.TrimSpace(origin), "/")
		if origin == "" {
			continue
		}
		if !strings.HasPrefix(origin, "https://") && !strings.HasPrefix(origin, "http://localhost") {
			return Config{}, fmt.Errorf("APP_ORIGINS: %q must use https (or be http://localhost)", origin)
		}
		cfg.AppOrigins = append(cfg.AppOrigins, origin)
	}
	if len(cfg.AppOrigins) == 0 {
		return Config{}, fmt.Errorf("APP_ORIGINS: no origin given")
	}
	// The server redeems the codes as confidential client, so both providers need a secret.
	for name, p := range map[string]OIDCProvider{"MICROSOFT": cfg.Microsoft, "GOOGLE": cfg.Google} {
		if p.ClientID != "" && p.ClientSecret == "" {
			return Config{}, fmt.Errorf("OIDC_%s_CLIENT_SECRET is required with OIDC_%s_CLIENT_ID", name, name)
		}
	}
	return cfg, nil
}

// FromEnv loads the configuration from the process environment.
func FromEnv() (Config, error) {
	return Load(os.Getenv)
}
