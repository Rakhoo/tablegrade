// Operator notifications via ntfy: a push for a new access request and a daily reminder
// while requests are open. Messages carry no personal data.

package api

import (
	"context"
	"fmt"
	"log/slog"
	"time"

	"github.com/Rakhoo/tablegrade/server/internal/store"
)

// Limit of operator notifications (all accounts together).
const notifyPerHour = 10

// notifyAccessRequest tells the operator in the background that an account waits for
// approval. The message names only the app origin, never the address or the note.
func (s *Server) notifyAccessRequest() {
	if s.notifier == nil {
		return
	}
	if ok, _ := s.notifyLimit.Allow("access"); !ok {
		slog.Warn("access request notification skipped: limit reached")
		return
	}
	message := "Ein Konto wartet auf Freigabe: " + s.cfg.AppOrigins[0]
	// The notifier bounds the delivery itself; the request context ends with the response.
	go s.sendNotification(context.Background(), "Notenfeder: neue Zugangsanfrage", message)
}

// sendNotification delivers one notification and logs a failure.
func (s *Server) sendNotification(ctx context.Context, title, message string) {
	if err := s.notifier.Notify(ctx, title, message); err != nil {
		slog.Error("operator notification failed", "title", title, "err", err)
	}
}

// reminderHour is the local hour (Europe/Berlin) of the daily reminder about open requests.
const reminderHour = 8

// reminderZone is the operator's time zone; main.go embeds the zone data.
const reminderZone = "Europe/Berlin"

// RunReminders checks every hour and reminds the operator once a day, in the reminder hour,
// of open access requests. It does nothing without a notifier.
func (s *Server) RunReminders(ctx context.Context) {
	if s.notifier == nil {
		return
	}
	zone, err := time.LoadLocation(reminderZone)
	if err != nil {
		slog.Error("reminders off: time zone missing", "err", err)
		return
	}
	ticker := time.NewTicker(time.Hour)
	defer ticker.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
		}
		if s.now().In(zone).Hour() == reminderHour {
			s.RemindOpenRequests(ctx)
		}
	}
}

// RemindOpenRequests sends one notification with the number of open requests, if any.
func (s *Server) RemindOpenRequests(ctx context.Context) {
	users, err := s.store.ListUsers(ctx)
	if err != nil {
		slog.Error("listing accounts for the reminder failed", "err", err)
		return
	}
	n := countOpenRequests(users)
	if n == 0 {
		return
	}
	message := fmt.Sprintf("%d offene Zugangsanfrage(n): %s", n, s.cfg.AppOrigins[0])
	s.sendNotification(ctx, "Notenfeder: offene Zugangsanfragen", message)
}

// countOpenRequests counts accounts that sent a request and wait for a decision.
func countOpenRequests(users []store.User) int {
	n := 0
	for _, u := range users {
		if u.IsOpen() && hasRequest(u) {
			n++
		}
	}
	return n
}
