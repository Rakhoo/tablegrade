package notify

import (
	"context"
	"io"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestNtfy(t *testing.T) {
	var title, auth, body string
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		title, auth = r.Header.Get("Title"), r.Header.Get("Authorization")
		b, _ := io.ReadAll(r.Body)
		body = string(b)
	}))
	defer srv.Close()
	n := Ntfy{URL: srv.URL + "/topic", Token: "tk_secret"}
	if err := n.Notify(context.Background(), "Hello", "Grüße"); err != nil {
		t.Fatal(err)
	}
	if title != "Hello" || auth != "Bearer tk_secret" || body != "Grüße" {
		t.Errorf("got title %q, auth %q, body %q", title, auth, body)
	}
}

func TestNtfyError(t *testing.T) {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusForbidden)
	}))
	defer srv.Close()
	if err := (Ntfy{URL: srv.URL}).Notify(context.Background(), "t", "m"); err == nil {
		t.Error("expected an error for status 403")
	}
}
