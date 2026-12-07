#!/usr/bin/env python3
"""Normalize extracted Fanout curriculum, paper hierarchy, and search data into data/content-index.json."""

import json
from pathlib import Path

ROOT = Path("/mnt/NewVolume/projects/avg_programmer/cse_material")
DATA_DIR = ROOT / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)


def load_json(name: str):
    with open(DATA_DIR / "raw" / name, "r", encoding="utf-8") as f:
        return json.load(f)


def main():
    search_raw = load_json("fanout_search_index.json")
    mods_raw = load_json("fanout_modules_index.json")
    sys_course_raw = load_json("fanout_system_course.json")
    sys_papers_raw = load_json("fanout_system_and_papers.json")
    ml_math_raw = load_json("fanout_ml_math_curriculum.json")

    search_docs = search_raw["documents"]
    by_progress = {d["progressKey"]: d for d in search_docs if d.get("progressKey")}

    # 1. AI Research (12 modules, 108 lessons)
    ai_modules_src = mods_raw["/assets/curriculum-Bt9VWdUR.js"]["i"]
    ai_modules = []
    ai_lesson_count = 0
    for idx, mod in enumerate(ai_modules_src, start=1):
        lessons = []
        for l_idx, l in enumerate(mod.get("lessons", []), start=1):
            pk = f"{mod['id']}/{l['id']}"
            sdoc = by_progress.get(pk, {})
            lessons.append({
                "order": l_idx,
                "id": l["id"],
                "title": l["title"],
                "path": sdoc.get("path") or f"/ai/lessons/{mod['id']}-{l['id']}",
                "access": "free" if not l.get("locked", True) else "pro",
                "progressKey": pk,
                "youtubeId": l.get("youtubeId") or None,
                "hasInlineContent": bool(l.get("content")),
            })
        ai_lesson_count += len(lessons)
        ai_modules.append({
            "order": idx,
            "id": mod["id"],
            "number": f"{idx:02d}",
            "title": mod["title"],
            "shortTitle": mod.get("shortTitle") or mod["title"],
            "description": mod.get("description", ""),
            "lessonCount": len(lessons),
            "lessons": lessons,
        })

    # 2. Inference Engineering (10 spaces, 32 modules, 226 lessons)
    inf_spaces_src = mods_raw["/assets/lessonCurriculum-KSLUBTm3.js"]["n"]
    inf_tracks = mods_raw["/assets/lessonCurriculum-KSLUBTm3.js"]["i"]
    inf_spaces = []
    inf_module_count = 0
    inf_lesson_count = 0
    for sp in inf_spaces_src:
        sp_modules = []
        sp_lesson_count = 0
        for mod in sp.get("modules", []):
            inf_module_count += 1
            lessons = []
            for l_idx, l in enumerate(mod.get("lessons", []), start=1):
                pk = f"inference/{l['id']}"
                sdoc = by_progress.get(pk, {})
                lessons.append({
                    "order": l_idx,
                    "id": l["id"],
                    "code": l.get("code", ""),
                    "title": l["title"],
                    "path": sdoc.get("path") or f"/inference-eng/curriculum/{l['id']}",
                    "access": sdoc.get("access", "pro"),
                    "progressKey": pk,
                })
            sp_lesson_count += len(lessons)
            sp_modules.append({
                "id": mod["id"],
                "number": mod.get("number", ""),
                "title": mod["title"],
                "orientation": mod.get("orientation", ""),
                "lessonCount": len(lessons),
                "lessons": lessons,
            })
        inf_lesson_count += sp_lesson_count
        inf_spaces.append({
            "id": sp["id"],
            "number": sp["number"],
            "title": sp["title"],
            "moduleCount": len(sp_modules),
            "lessonCount": sp_lesson_count,
            "modules": sp_modules,
        })

    # 3. AI Engineering (9 modules, 43 lessons)
    ae_modules_src = mods_raw["/assets/curriculum-xXkmIC4I.js"]["t"]
    ae_modules = []
    ae_lesson_count = 0
    for idx, mod in enumerate(ae_modules_src, start=1):
        lessons = []
        for l_idx, l in enumerate(mod.get("lessons", []), start=1):
            pk = f"ai-engineering/{l['slug']}"
            sdoc = by_progress.get(pk, {})
            lessons.append({
                "order": l_idx,
                "slug": l["slug"],
                "title": l["title"],
                "kind": l.get("kind", "lesson"),
                "durationSec": l.get("durationSec"),
                "summary": l.get("summary", ""),
                "path": sdoc.get("path") or f"/ai-engineering/lessons/{l['slug']}",
                "access": sdoc.get("access", "pro"),
                "progressKey": pk,
            })
        ae_lesson_count += len(lessons)
        ae_modules.append({
            "order": idx,
            "id": mod["id"],
            "number": f"{idx:02d}",
            "title": mod["title"],
            "shortTitle": mod.get("shortTitle") or mod["title"],
            "lessonCount": len(lessons),
            "lessons": lessons,
        })

    # 4. System Design (3 parts, 165 lessons + 35 systems = 200 units, 12 builds)
    sys_parts_src = sys_course_raw["courseMod"]["t"]
    sys_builds_src = sys_course_raw["courseMod"]["y"]
    sys_items_meta = {it["key"]: it for it in sys_course_raw["sysItems"]}
    sys_parts = []
    sys_module_count = 0
    sys_lesson_count = 0
    sys_system_count = 0
    for part in sys_parts_src:
        p_modules = []
        p_lesson_count = 0
        p_system_count = 0
        for mod in part.get("modules", []):
            sys_module_count += 1
            units = []
            m_lessons = 0
            m_systems = 0
            for u_idx, u in enumerate(mod.get("units", []), start=1):
                pk = f"system/{u['slug']}"
                sdoc = by_progress.get(pk, {})
                imeta = sys_items_meta.get(pk, {})
                kind = u.get("kind", "lesson")
                if kind == "lesson":
                    m_lessons += 1
                else:
                    m_systems += 1
                units.append({
                    "order": u_idx,
                    "slug": u["slug"],
                    "title": u["title"],
                    "kind": kind,
                    "path": sdoc.get("path") or imeta.get("path") or f"/system/archive/{u['slug']}",
                    "access": "free" if imeta.get("free") or sdoc.get("access") == "free" else "pro",
                    "progressKey": pk,
                })
            p_lesson_count += m_lessons
            p_system_count += m_systems
            p_modules.append({
                "id": mod["id"],
                "number": mod.get("number", ""),
                "title": mod["title"],
                "summary": mod.get("summary", ""),
                "lessonCount": m_lessons,
                "systemCount": m_systems,
                "unitCount": len(units),
                "units": units,
            })
        sys_lesson_count += p_lesson_count
        sys_system_count += p_system_count
        sys_parts.append({
            "id": part["id"],
            "number": part["number"],
            "title": part["title"],
            "summary": part.get("summary", ""),
            "hours": part.get("hours"),
            "moduleCount": len(p_modules),
            "lessonCount": p_lesson_count,
            "systemCount": p_system_count,
            "unitCount": p_lesson_count + p_system_count,
            "modules": p_modules,
        })

    # 5. Advanced ML Mathematics (12 modules, 47 groups, 301 topics + 9 decoder videos)
    ml_modules_src = ml_math_raw["modules"]
    ml_modules = []
    ml_group_count = 0
    ml_topic_count = 0
    for idx, mod in enumerate(ml_modules_src, start=1):
        groups = []
        for g_idx, grp in enumerate(mod.get("groups", []), start=1):
            ml_group_count += 1
            topics = []
            for t_idx, t in enumerate(grp.get("topics", []), start=1):
                pk = f"ml-math/{mod['id']}/{t['id']}"
                sdoc = by_progress.get(pk, {})
                topics.append({
                    "order": t_idx,
                    "id": t["id"],
                    "slug": t["slug"],
                    "title": t["title"],
                    "outcome": t.get("outcome", ""),
                    "access": t.get("access", sdoc.get("access", "pro")),
                    "path": sdoc.get("path") or f"/ml-math/lessons/{t['slug']}",
                    "progressKey": pk,
                })
            ml_topic_count += len(topics)
            groups.append({
                "order": g_idx,
                "id": grp["id"],
                "title": grp["title"],
                "topicCount": len(topics),
                "topics": topics,
            })
        ml_modules.append({
            "order": idx,
            "id": mod["id"],
            "number": f"{idx:02d}",
            "title": mod["title"],
            "shortTitle": mod.get("shortTitle") or mod["title"],
            "thesis": mod.get("thesis", ""),
            "groupCount": len(groups),
            "topicCount": sum(g["topicCount"] for g in groups),
            "groups": groups,
        })

    ml_videos = [
        {
            "id": d["id"],
            "title": d["title"],
            "path": d["path"],
            "access": d.get("access", "free"),
            "progressKey": d.get("progressKey"),
        }
        for d in search_docs
        if d.get("space") == "ml-math" and d.get("kind") == "video"
    ]

    # 6. Paper Hierarchy (4 tracks, 98 placements, unique papers)
    ph_tracks_src = sys_papers_raw["paperHierarchy"]
    ph_tracks = []
    unique_paper_ids = set()
    total_placements = 0
    for track in ph_tracks_src:
        placements = []
        for p_idx, pl in enumerate(track.get("placements", []), start=1):
            paper = pl.get("paper", {})
            pid = paper.get("id")
            if pid:
                unique_paper_ids.add(pid)
            placements.append({
                "order": p_idx,
                "id": pid,
                "title": paper.get("title", ""),
                "authors": paper.get("authors", ""),
                "year": paper.get("year"),
                "url": paper.get("url", ""),
                "dailyId": paper.get("dailyId"),
                "homeTrack": paper.get("homeTrack"),
                "why": pl.get("why") or paper.get("why") or "",
                "tier": pl.get("tier") or pl.get("group") or None,
            })
        total_placements += len(placements)
        ph_tracks.append({
            "id": track["id"],
            "title": track["title"],
            "shortTitle": track.get("shortTitle", track["title"]),
            "description": track.get("description", ""),
            "paperCount": len(placements),
            "placements": placements,
        })

    # 7. Collections from search index & daily papers
    daily_papers = mods_raw["/assets/paperHierarchy-Cbi2u3-b.js"]["m"]
    labs = [
        {
            "id": d["id"],
            "title": d["title"],
            "subtitle": d.get("subtitle", ""),
            "path": d["path"],
            "access": d.get("access", "free"),
        }
        for d in search_docs
        if d.get("space") == "labs" and d.get("kind") == "lab"
    ]
    roadmaps = [
        {
            "id": d["id"],
            "title": d["title"],
            "path": d["path"],
        }
        for d in search_docs
        if d.get("space") == "roadmaps"
    ]
    tools = [
        {
            "id": d["id"],
            "title": d["title"],
            "subtitle": d.get("subtitle", ""),
            "path": d["path"],
            "external": d.get("external", False),
        }
        for d in search_docs
        if d.get("space") == "tools"
    ]
    blog_posts = [
        {
            "id": d["id"],
            "title": d["title"],
            "subtitle": d.get("subtitle", ""),
            "path": d["path"],
        }
        for d in search_docs
        if d.get("space") == "blog"
    ]

    inference_extras = {
        "papers": sum(1 for d in search_docs if d.get("space") == "inference" and d.get("kind") == "paper"),
        "topics": sum(1 for d in search_docs if d.get("space") == "inference" and d.get("kind") == "topic"),
        "tools": sum(1 for d in search_docs if d.get("space") == "inference" and d.get("kind") == "tool"),
        "resources": sum(1 for d in search_docs if d.get("space") == "inference" and d.get("kind") == "resource"),
    }
    math_decoder_counts = {
        "formulas": sum(1 for d in search_docs if d.get("space") == "math-decoder" and d.get("kind") == "formula"),
        "notations": sum(1 for d in search_docs if d.get("space") == "math-decoder" and d.get("kind") == "notation"),
    }

    index = {
        "meta": {
            "source": "https://fanout.sh/",
            "extractedAt": search_raw.get("fetchedAt") or "2026-12-07",
            "totals": {
                "courses": 5,
                "aiResearchLessons": ai_lesson_count,
                "inferenceLessons": inf_lesson_count,
                "aiEngineeringLessons": ae_lesson_count,
                "systemDesignLessons": sys_lesson_count,
                "systemDesignSystems": sys_system_count,
                "systemDesignUnits": sys_lesson_count + sys_system_count,
                "systemDesignBuilds": len(sys_builds_src),
                "mlMathTopics": ml_topic_count,
                "mlMathVideos": len(ml_videos),
                "paperHierarchyPlacements": total_placements,
                "paperHierarchyUnique": len(unique_paper_ids),
                "dailyPapers": len(daily_papers),
                "labs": len(labs),
                "tools": len(tools),
                "blogPosts": len(blog_posts),
                "mathDecoder": math_decoder_counts,
                "inferenceExtras": inference_extras,
            },
        },
        "courses": [
            {
                "id": "ai-research",
                "title": "AI Research",
                "overviewPath": "/ai/overview",
                "summary": "From mathematical foundations and neural networks from scratch to transformers, RL, LLMs, fine-tuning, and MLOps.",
                "moduleCount": len(ai_modules),
                "unitCount": ai_lesson_count,
                "unitLabel": "lessons",
                "modules": ai_modules,
            },
            {
                "id": "inference",
                "title": "Inference Engineering",
                "overviewPath": "/inference-eng",
                "summary": "From inference fundamentals and measurement to serving engines, single-GPU and kernel optimization, distributed inference, and production.",
                "spaceCount": len(inf_spaces),
                "moduleCount": inf_module_count,
                "unitCount": inf_lesson_count,
                "unitLabel": "lessons",
                "tracks": inf_tracks,
                "spaces": inf_spaces,
                "extras": inference_extras,
            },
            {
                "id": "ai-engineering",
                "title": "AI Engineering",
                "overviewPath": "/ai-engineering/overview",
                "summary": "Embeddings and retrieval, LLM internals, transformer walkthroughs, inference optimizations, tradeoffs, reasoning, and agents.",
                "moduleCount": len(ae_modules),
                "unitCount": ae_lesson_count,
                "unitLabel": "lessons",
                "modules": ae_modules,
            },
            {
                "id": "system-design",
                "title": "System Design",
                "overviewPath": "/system/overview",
                "summary": "Distributed systems fundamentals, 35 end-to-end system designs, advanced distributed protocols, and 12 runnable builds.",
                "partCount": len(sys_parts),
                "moduleCount": sys_module_count,
                "lessonCount": sys_lesson_count,
                "systemCount": sys_system_count,
                "unitCount": sys_lesson_count + sys_system_count,
                "unitLabel": "lessons & systems",
                "parts": sys_parts,
                "builds": sys_builds_src,
            },
            {
                "id": "ml-math",
                "title": "Advanced ML Mathematics",
                "overviewPath": "/ml-math/overview",
                "summary": "Set language, linear algebra, probability, optimization, information theory, and statistical inference for ML.",
                "moduleCount": len(ml_modules),
                "groupCount": ml_group_count,
                "unitCount": ml_topic_count,
                "videoCount": len(ml_videos),
                "unitLabel": "topics",
                "modules": ml_modules,
                "videos": ml_videos,
            },
        ],
        "paperHierarchy": {
            "path": "/papers",
            "trackCount": len(ph_tracks),
            "placementCount": total_placements,
            "uniquePaperCount": len(unique_paper_ids),
            "tracks": ph_tracks,
        },
        "collections": {
            "labs": labs,
            "roadmaps": roadmaps,
            "tools": tools,
            "dailyPapers": [
                {
                    "id": p.get("id"),
                    "date": p.get("date"),
                    "title": p.get("title"),
                    "url": p.get("url"),
                    "path": f"/daily/{p.get('id')}",
                }
                for p in daily_papers
            ],
            "blogPosts": blog_posts,
        },
    }

    out_path = DATA_DIR / "content-index.json"
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(index, f, indent=2, ensure_ascii=False)

    js_path = DATA_DIR / "content-index.js"
    with open(js_path, "w", encoding="utf-8") as f:
        f.write("window.FANOUT_CONTENT_INDEX = ")
        json.dump(index, f, separators=(",", ":"), ensure_ascii=False)
        f.write(";\n")

    print("Wrote:", out_path)
    print("Wrote:", js_path)
    print("Totals:", json.dumps(index["meta"]["totals"], indent=2))


if __name__ == "__main__":
    main()
