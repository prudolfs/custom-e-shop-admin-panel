#!/bin/bash
usage="Usage: sync-db <source-db-name> <target-db-name>"
host="167.71.7.118"
user="rudis"
if [[ ! "$1" ]]; then
        echo "Source DB name missing"
        echo "$usage"
        exit
fi

if [[ ! "$2" ]]; then
        echo "Target DB name missing"
        echo "$usage"
        exit
fi
src=$1
trg=$2

echo "Piping "$src" database to "$trg" through interwebs..."
ssh "$user@$host" "mongodump --quiet --archive --gzip -d "$src"" | mongorestore --archive --gzip --drop

echo "Done."