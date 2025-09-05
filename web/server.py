import uvicorn
import logging
from fastapi import FastAPI, Request
from pydantic import BaseModel

from core.app import DupeGuru
from web.dummy_view import DummyView

app = FastAPI()

@app.middleware("http")
async def log_requests(request: Request, call_next):
    logging.basicConfig(level=logging.INFO)
    logging.info(f"Request: {request.method} {request.url}")
    response = await call_next(request)
    logging.info(f"Response: {response.status_code}")
    return response

view = DummyView()
core_app = DupeGuru(view=view, headless=True)


class DirectoryPath(BaseModel):
    path: str


class ScanOptions(BaseModel):
    profile_scan: bool = False


@app.get("/")
def read_root():
    return {"Hello": "World"}


from core.app import AppMode


APP_MODE_MAP = {
    AppMode.STANDARD: "STANDARD",
    AppMode.MUSIC: "MUSIC",
    AppMode.PICTURE: "PICTURE",
}


@app.get("/status")
def get_status():
    return {
        "app_name": core_app.NAME,
        "app_mode": APP_MODE_MAP.get(core_app.app_mode, "UNKNOWN"),
        "directories": [str(p) for p in core_app.directories],
        "results_count": len(core_app.results.groups),
    }


@app.post("/directories")
def add_directory(directory: DirectoryPath):
    core_app.add_directory(directory.path)
    return {"message": f"Directory '{directory.path}' added."}


@app.get("/directories")
def get_directories():
    return {"directories": [str(p) for p in core_app.directories]}


@app.delete("/directories")
def remove_directory(directory: DirectoryPath):
    path_to_remove = directory.path
    # This is still not ideal, as it iterates over all directories. A better
    # implementation would be to have a more efficient way to find the index.
    index_to_remove = -1
    for i, p in enumerate(core_app.directories):
        if str(p) == path_to_remove:
            index_to_remove = i
            break
    if index_to_remove != -1:
        core_app.remove_directories([index_to_remove])
        return {"message": f"Directory '{path_to_remove}' removed."}
    else:
        return {"error": f"Directory '{path_to_remove}' not found."}


@app.post("/scan")
def start_scan(options: ScanOptions):
    core_app.start_scanning(profile_scan=options.profile_scan)
    return {"message": "Scan started."}


@app.get("/results")
def get_results():
    results = []
    for i, group in enumerate(core_app.results.groups):
        results.append(
            {
                "group_id": i,
                "ref_file": str(group.ref.path),
                "dupe_count": len(group.dupes),
            }
        )
    return {"results": results}


@app.get("/results/{group_id}")
def get_result_group(group_id: int):
    try:
        group = core_app.results.groups[group_id]
        return {
            "group_id": group_id,
            "ref_file": str(group.ref.path),
            "dupes": [core_app.get_display_info(dupe, group) for dupe in group.dupes],
        }
    except IndexError:
        return {"error": "Group not found."}


class MarkDuplicatesRequest(BaseModel):
    dupes: list[str]  # list of file paths
    mark: bool = True


@app.post("/results/actions/mark")
def mark_duplicates(request: MarkDuplicatesRequest):
    dupes_to_mark = []
    for path in request.dupes:
        # This is inefficient, but it's a start. A better way would be to
        # have a quick lookup from path to dupe object.
        for group in core_app.results.groups:
            for dupe in group.dupes:
                if str(dupe.path) == path:
                    dupes_to_mark.append(dupe)
    for dupe in dupes_to_mark:
        core_app.mark_dupe(dupe, request.mark)
    return {"message": "Duplicates marked."}


@app.post("/results/actions/delete_marked")
def delete_marked():
    core_app.delete_marked()
    return {"message": "Marked duplicates deleted."}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
