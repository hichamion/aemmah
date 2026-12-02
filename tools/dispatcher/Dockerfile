FROM alpine:3.20
RUN apk add --no-cache curl ca-certificates
COPY --chmod=755 dispatch.sh /usr/local/bin/dispatch
USER nobody
ENTRYPOINT ["/usr/local/bin/dispatch"]
