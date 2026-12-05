package api

import (
	"context"
	"net/http"
	"strings"
	"testing"
	"time"
)

// fakeNotifier records the messages it gets.
type fakeNotifier chan string

// Notify sends the message to the channel.
func (f fakeNotifier) Notify(_ context.Context, _, message string) error {
	f <- message
	return nil
}

func TestAccessRequestNotification(t *testing.T) {
	sent := make(fakeNotifier, 10)
	e := newEnv(t, WithNotifier(sent))
	put := func(token, body string) {
		t.Helper()
		if code := e.do(http.MethodPut, "/api/v1/account/contact", token, body, nil).Code; code != http.StatusNoContent {
			t.Fatalf("contact: %d", code)
		}
	}
	expect := func(want bool) {
		t.Helper()
		select {
		case msg := <-sent:
			if !want {
				t.Fatalf("unexpected notification %q", msg)
			}
			if strings.Contains(msg, "anna") || !strings.Contains(msg, testOrigin) {
				t.Errorf("message %q", msg)
			}
		case <-time.After(200 * time.Millisecond):
			if want {
				t.Fatal("no notification")
			}
		}
	}

	anna := e.registerPasskey(newAuthenticator(t, true), "iPad")
	put(anna.SessionToken, `{"email":"anna@example.org","note":"Hi"}`)
	expect(true)
	// Editing the same request does not notify again.
	put(anna.SessionToken, `{"email":"anna@example.org","note":"Hallo"}`)
	expect(false)

	// Approved accounts that add a contact are no request (dev sign-ins are approved).
	ben := e.login("", "PC")
	put(ben.SessionToken, `{"email":"ben@example.org","note":""}`)
	expect(false)

	// A rejected account that edits its request does not notify either.
	carl := e.registerPasskey(newAuthenticator(t, true), "Mac")
	if err := e.store.SetRejected(context.Background(), carl.UserID, 1); err != nil {
		t.Fatal(err)
	}
	put(carl.SessionToken, `{"email":"carl@example.org","note":""}`)
	expect(false)
	var info struct {
		Rejected bool `json:"rejected"`
	}
	e.do(http.MethodGet, "/api/v1/auth/session", carl.SessionToken, "", &info)
	if !info.Rejected {
		t.Error("session does not report the rejection")
	}
}

func TestRemindOpenRequests(t *testing.T) {
	sent := make(fakeNotifier, 10)
	e := newEnv(t, WithNotifier(sent))
	ctx := context.Background()
	e.srv.RemindOpenRequests(ctx)
	if len(sent) != 0 {
		t.Fatal("reminder without open requests")
	}
	for i, name := range []string{"iPad", "PC", "Mac"} {
		s := e.registerPasskey(newAuthenticator(t, true), name)
		if err := e.store.SetContact(ctx, s.UserID, "", "Hi"); err != nil {
			t.Fatal(err)
		}
		// The second is rejected, the third approved: only the first stays open.
		switch i {
		case 1:
			_ = e.store.SetRejected(ctx, s.UserID, 1)
		case 2:
			_ = e.store.SetApproved(ctx, s.UserID, 1)
		}
	}
	e.srv.RemindOpenRequests(ctx)
	if msg := <-sent; !strings.HasPrefix(msg, "1 offene") {
		t.Errorf("message %q", msg)
	}
}
