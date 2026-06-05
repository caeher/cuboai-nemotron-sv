from huggingface_hub import snapshot_download

snapshot_download(
    repo_id="nvidia/Nemotron-Personas-El-Salvador",
    repo_type="dataset",
    local_dir="./data",
)