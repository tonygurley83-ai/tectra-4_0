for f in *.sql; do
    echo "Running $f..."
    psql -d fea_nix_source -f "$f"
done

for f in migrations/*.sql; do
    psql -d fea_nix_source -f "$f"
done

for f in procedures/*.sql; do
    psql -d fea_nix_source -f "$f"
done
