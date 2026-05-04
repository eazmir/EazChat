FROM debian:latest

WORKDIR /app
COPY  . .

RUN apt update && apt -y install make g++

RUN make re

EXPOSE 6667

CMD [ "./ircserv" ,"4444","0000"]