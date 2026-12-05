package config

import (
	"slices"
	"testing"
)

func env(values map[string]string) func(string) string {
	return func(key string) string { return values[key] }
}

func TestLoadDefaults(t *testing.T) {
	cfg, err := Load(env(nil))
	if err != nil {
		t.Fatal(err)
	}
	if cfg.ListenAddr != ":8080" || cfg.RPID != "notenfeder.de" {
		t.Errorf("unexpected defaults: %+v", cfg)
	}
	want := []string{"https://app.notenfeder.de"}
	if !slices.Equal(cfg.AppOrigins, want) {
		t.Errorf("AppOrigins = %v, want %v", cfg.AppOrigins, want)
	}
}

func TestLoadOrigins(t *testing.T) {
	cfg, err := Load(env(map[string]string{"APP_ORIGINS": " https://a.example/ , http://localhost:5173,"}))
	if err != nil {
		t.Fatal(err)
	}
	want := []string{"https://a.example", "http://localhost:5173"}
	if !slices.Equal(cfg.AppOrigins, want) {
		t.Errorf("AppOrigins = %v, want %v", cfg.AppOrigins, want)
	}
	if _, err := Load(env(map[string]string{"APP_ORIGINS": "http://evil.example"})); err == nil {
		t.Error("expected an error for a plain http origin")
	}
}

func TestLoadOIDCNeedsSecret(t *testing.T) {
	for _, key := range []string{"OIDC_GOOGLE_CLIENT_ID", "OIDC_MICROSOFT_CLIENT_ID"} {
		if _, err := Load(env(map[string]string{key: "id"})); err == nil {
			t.Errorf("%s: expected an error without client secret", key)
		}
	}
}

func TestLoadNotifyURL(t *testing.T) {
	cfg, err := Load(env(map[string]string{"NOTIFY_URL": "https://ntfy.example/topic", "NOTIFY_TOKEN": "tk_x"}))
	if err != nil || cfg.NotifyURL != "https://ntfy.example/topic" || cfg.NotifyToken != "tk_x" {
		t.Errorf("cfg %+v, err %v", cfg, err)
	}
	if _, err := Load(env(map[string]string{"NOTIFY_URL": "ntfy.example/topic"})); err == nil {
		t.Error("expected an error for a URL without scheme")
	}
}
