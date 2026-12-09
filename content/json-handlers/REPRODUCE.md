# Reproduce the three-handler JSON benchmark

Start in the extracted report directory on an ARM64 Docker VM with at least six logical CPUs, sufficient memory for release compilation, Python 3, curl, tar, and shasum. The recorded VM had eight CPUs and 15.6 GiB. Use a directory shared with Docker. The Docker object names starting with `ijh-` must be available. Create an empty sibling directory for each run so its output is independent of the published results.

```sh
mkdir ../json-handler-rerun
cp -R fixture inputs build.sh start.sh bench.cjs measure.py report.py charts.py historical.json ../json-handler-rerun/
cd ../json-handler-rerun
sh build.sh
sh start.sh
python3 measure.py
python3 report.py
python3 charts.py
```

The build scripts unpack the supplied Inkspect snapshots and compile both full servers. The Next.js snapshot uses the locked 16.5.1 dependencies, Node 22, Linux ARM64 Go 1.27.5, Turbopack, standalone production output and experimental.goRoutes. Both JSON routes use the same request-specific arithmetic. The Go fixture explicitly rejects non-digit IDs, including a leading plus sign. Rust uses the published rustjx and cargo-rustjx 0.2.3 packages, Rust 1.99.1, a Cargo release build, and the site's existing RustJX HTTP application and middleware. The Rust handler is registered via `App::api("/api/bench/rust", get(bench_json::get))`. The site's public HTML documents are generated before server startup. Inputs, lockfiles and the benchmark fixtures are included in the archives. Image digests, binary checksums, startup commands and memory limits are in [environment.txt](environment.txt), [checksums.txt](checksums.txt) and [start.sh](start.sh).

The renderer in charts.py uses ReportLab's chart library. Install ReportLab in your Python environment to regenerate the SVG files. The benchmark and numerical report use Python's standard library and Node's built-in HTTP client. Preparation needs network access for dependencies. Measurement uses an internal Docker network with no published ports.

The client checks five fixed IDs across all three handlers before warm-up. Measured IDs use an increasing sequence padded to eight digits. Each response must be HTTP 200, exactly the expected JSON bytes in field order, application/json, private, no-store, the handler's expected runtime header, and identity encoding. Timing ends after the full body arrives and before the client validates it. Each socket has at most one request in flight. The client drains outstanding responses after the ten-second issuance window. Throughput includes drain time. The application receives load from one handler profile at a time. Each handler warms up at 8 connections for 4 seconds and then at the measured concurrency for 1 second before every window.

Round order is 1/16/64, 64/16/1, 1/16/64. Handler order rotates as a function of round and connection level. Each handler occupies each position exactly once per level. The order, timestamps, elapsed seconds, error counts and per-window measurements are in [rounds.json](rounds.json). Compressed files in `latencies/` store one IEEE-754 float64 millisecond value per successful request in little-endian order. The reporter independently verifies the pooled percentiles and throughput from these files.

RAM is sampled from Docker stats on the host during the same timing windows. The sampler ignores the first two seconds of each window and selects the target server's samples. Median and observed peak use those samples across the three rounds. Go and TypeScript share the complete Next.js container's working set. The RustJX figures cover the whole Rust site container. Both servers stay up across all windows.

To release only the objects created by these scripts:

```sh
docker stop ijh-next ijh-rust ijh-keeper
docker rm ijh-client ijh-next ijh-rust ijh-keeper
docker volume rm ijh-runtime
docker network rm ijh-net
```
