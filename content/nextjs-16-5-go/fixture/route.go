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
	seed, err := strconv.Atoi(id)
	if err != nil || len(id) != 8 || seed < 0 {
		http.Error(w, "invalid request id", http.StatusBadRequest)
		return
	}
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
