CPU -> AMD Ryzen 7 7735HS
RAM -> 16 GB
Node version -> v25.9.0

Baseline benchmarks:-

1)Direct request to the service ->

Command:- npx autocannon -c 50 -d 10 http://localhost:4002/42

a)avg requests/sec -> 11,833 
b)average latency -> 3.63 ms
c)p99 latency -> 8 ms

2)Request to the service through the gateway ->

Command:- npx autocannon -c 50 -d 10 http://localhost:3000/api/orders/42

a)avg requests/sec -> 4,577
b)average latency -> 8.9 ms
c)p99 latency -> 25 ms

#Synchronous logging per request costs about 42% of throughput
