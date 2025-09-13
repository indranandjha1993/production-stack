#!/bin/bash

# MinIO Client Management Script
# Usage: ./scripts/minio-client.sh [command] [args...]

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

# Load environment variables
if [ -f "$PROJECT_DIR/.env" ]; then
    source "$PROJECT_DIR/.env"
fi

MINIO_ALIAS="minio"
MINIO_ENDPOINT="http://localhost:9000"

# Function to run mc command in container
run_mc() {
    docker run --rm -it \
        --network "${COMPOSE_PROJECT_NAME}_storage_internal" \
        -e MC_HOST_${MINIO_ALIAS}="http://${MINIO_ROOT_USER}:${MINIO_ROOT_PASSWORD}@minio:9000" \
        minio/mc:${MINIO_CLIENT_VERSION:-latest} \
        "$@"
}

# Function to show usage
show_usage() {
    echo "MinIO Client Management Script"
    echo ""
    echo "Usage: $0 [command] [args...]"
    echo ""
    echo "Commands:"
    echo "  ls [bucket]              List buckets or objects in bucket"
    echo "  mb <bucket>              Create bucket"
    echo "  rb <bucket>              Remove bucket"
    echo "  cp <src> <dst>           Copy files/objects"
    echo "  rm <path>                Remove object"
    echo "  policy <bucket>          Show bucket policy"
    echo "  policy-set <policy> <bucket>  Set bucket policy (public/private)"
    echo "  stat <path>              Show object statistics"
    echo "  admin info               Show server info"
    echo "  admin heal               Heal storage"
    echo ""
    echo "Examples:"
    echo "  $0 ls                    # List all buckets"
    echo "  $0 ls n8n-files          # List objects in n8n-files bucket"
    echo "  $0 mb my-bucket          # Create new bucket"
    echo "  $0 cp ./file.txt minio/my-bucket/  # Upload file"
    echo "  $0 policy-set public my-bucket     # Make bucket public"
}

# Main command handling
case "${1:-help}" in
    "ls")
        if [ -z "$2" ]; then
            run_mc ls $MINIO_ALIAS
        else
            run_mc ls "$MINIO_ALIAS/$2"
        fi
        ;;
    "mb")
        if [ -z "$2" ]; then
            echo "Error: Bucket name required"
            exit 1
        fi
        run_mc mb "$MINIO_ALIAS/$2"
        ;;
    "rb")
        if [ -z "$2" ]; then
            echo "Error: Bucket name required"
            exit 1
        fi
        run_mc rb "$MINIO_ALIAS/$2"
        ;;
    "cp")
        if [ -z "$2" ] || [ -z "$3" ]; then
            echo "Error: Source and destination required"
            exit 1
        fi
        run_mc cp "$2" "$3"
        ;;
    "rm")
        if [ -z "$2" ]; then
            echo "Error: Path required"
            exit 1
        fi
        run_mc rm "$MINIO_ALIAS/$2"
        ;;
    "policy")
        if [ -z "$2" ]; then
            echo "Error: Bucket name required"
            exit 1
        fi
        run_mc policy get "$MINIO_ALIAS/$2"
        ;;
    "policy-set")
        if [ -z "$2" ] || [ -z "$3" ]; then
            echo "Error: Policy and bucket name required"
            exit 1
        fi
        run_mc policy set "$2" "$MINIO_ALIAS/$3"
        ;;
    "stat")
        if [ -z "$2" ]; then
            echo "Error: Path required"
            exit 1
        fi
        run_mc stat "$MINIO_ALIAS/$2"
        ;;
    "admin")
        case "$2" in
            "info")
                run_mc admin info $MINIO_ALIAS
                ;;
            "heal")
                run_mc admin heal $MINIO_ALIAS
                ;;
            *)
                echo "Error: Unknown admin command: $2"
                echo "Available: info, heal"
                exit 1
                ;;
        esac
        ;;
    "help"|"--help"|"-h")
        show_usage
        ;;
    *)
        echo "Error: Unknown command: $1"
        echo ""
        show_usage
        exit 1
        ;;
esac
