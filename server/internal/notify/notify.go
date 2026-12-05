// Package notify sends short operator notifications to an ntfy topic
// (https://docs.ntfy.sh/publish/). Messages carry no personal data.
package notify

import (
	"context"
	"fmt"
	"net/http"
	"strings"
	"time"
)

// Notifier delivers a notification to the operator.
type Notifier interface {
	Notify(ctx context.Context, title, message string) error
}

// timeout bounds one delivery, so a slow ntfy server never piles up goroutines.
const timeout = 10 * time.Second

// Ntfy publishes to one ntfy topic URL, e.g. https://ntfy.notenfeder.de/notenfeder-admin.
type Ntfy struct {
	// URL is the full topic URL.
	URL string
	// Token is an ntfy access token; empty sends without authorization.
	Token string
	// Client defaults to http.DefaultClient.
	Client *http.Client
}

// Notify posts the message as body and the title as header. Title must be ASCII, because
// ntfy reads headers as Latin-1.
func (n Ntfy) Notify(ctx context.Context, title, message string) error {
	ctx, cancel := context.WithTimeout(ctx, timeout)
	defer cancel()
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, n.URL, strings.NewReader(message))
	if err != nil {
		return err
	}
	req.Header.Set("Title", title)
	req.Header.Set("Tags", "bell")
	if n.Token != "" {
		req.Header.Set("Authorization", "Bearer "+n.Token)
	}
	client := n.Client
	if client == nil {
		client = http.DefaultClient
	}
	res, err := client.Do(req)
	if err != nil {
		return err
	}
	defer res.Body.Close()
	if res.StatusCode >= 300 {
		return fmt.Errorf("ntfy: status %d", res.StatusCode)
	}
	return nil
}
