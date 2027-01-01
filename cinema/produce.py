"""Run a cinema-driven development cycle with an optional local coding agent."""
import argparse
import json
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]


def run(command, prompt=None):
    job = subprocess.run(command, cwd=ROOT, input=prompt, text=True,
                         stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    print(job.stdout, flush=True)
    return job.returncode, job.stdout[-4000:]


def cycle(scene, brief, output, developer, attempts, width):
    render = [sys.executable, 'cinema/render.py', str(scene), '--width', str(width),
              '--out', str(output)]
    contract = None
    edited = False
    for attempt in range(attempts+1):
        if not scene.exists():
            failure = 'Create the scene JSON with timed actions, shots and measurable requirements.'
        else:
            plan = json.loads(scene.read_text())
            if not plan.get('requires'):
                raise ValueError('Set measurable scene requirements before production')
            current = (plan['requires'], plan.get('subject'), plan.get('seed'))
            if contract is not None and contract != current:
                raise ValueError('Review changes to the scene contract before continuing')
            contract = current
            code, failure = run(render+['--rehearse'])
            if not code and edited:
                code, failure = run(['npm','test'])
            if not code:
                # A full take has its own verification before encoding.
                return run(render)[0]
        if not developer or attempt == attempts:
            print(failure, file=sys.stderr)
            return 1
        prompt = f"""Work in this café game repository. Read cinema/README.md.
Cinematic brief: {brief}
Scene: {scene}
Rehearsal feedback: {failure}
Implement missing physical or behavioural capabilities in ordinary gameplay.
Use the same interactions as the human player. Keep NPC reactions autonomous.
Add focused regression coverage. Preserve existing requirements, subject and seed.
Do not fake measurements, force outcomes, disable checks, publish or deploy.
Return after editing and testing. The parent process handles filming."""
        code, _ = run(developer, prompt)
        if code:
            return code
        edited = True


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('scene',type=Path)
    parser.add_argument('--brief',required=True)
    parser.add_argument('--out',type=Path,required=True)
    parser.add_argument('--attempts',type=int,choices=range(1,6),default=2)
    parser.add_argument('--width',type=int,choices=[270,540,720,1080],default=1080)
    # Only a caller-supplied executable can edit code. Scene data is never a shell command.
    parser.add_argument('--developer',nargs=argparse.REMAINDER)
    args=parser.parse_args()
    sys.exit(cycle(args.scene.resolve(),args.brief,args.out.resolve(),
                   args.developer,args.attempts,args.width))
