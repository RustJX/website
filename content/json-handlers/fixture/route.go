package route

import (
	"encoding/json"
	"net/http"
	"strconv"
)

type result struct {
	RequestID string `json:"requestId"`
	Total     int    `json:"total"`
}

func GET(w http.ResponseWriter, r *http.Request) {
	id := r.Header.Get("X-Bench-Id")
	if len(id) != 8 {
		http.Error(w, "invalid request id", http.StatusBadRequest)
		return
	}
	for _, digit := range id {
		if digit < '0' || digit > '9' {
			http.Error(w, "invalid request id", http.StatusBadRequest)
			return
		}
	}
	seed, _ := strconv.Atoi(id)
	total := 0
	for i := 0; i < 32; i++ {
		total += (seed + 7*i) % 41
	}
	body, err := json.Marshal(result{id, total})
	if err != nil {
		http.Error(w, "encoding failed", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "private, no-store")
	w.Header().Set("X-Bench-Runtime", "go")
	w.Write(body)
}
