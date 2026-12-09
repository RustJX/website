use axum::{
    Json,
    http::{HeaderMap, StatusCode},
    response::{IntoResponse, Response},
};
use serde::Serialize;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct ResultBody<'a> {
    request_id: &'a str,
    total: u32,
}

pub async fn get(headers: HeaderMap) -> Response {
    let Some(id) = headers.get("x-bench-id").and_then(|v| v.to_str().ok()) else {
        return StatusCode::BAD_REQUEST.into_response();
    };
    if id.len() != 8 || !id.bytes().all(|c| c.is_ascii_digit()) {
        return StatusCode::BAD_REQUEST.into_response();
    }
    let seed = id.parse::<u32>().expect("eight ASCII digits fit in u32");
    let total = (0..32).map(|i| (seed + 7 * i) % 41).sum();
    (
        [("cache-control", "private, no-store"), ("x-bench-runtime", "rustjx")],
        Json(ResultBody { request_id: id, total }),
    ).into_response()
}
