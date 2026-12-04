with open('other.txt', encoding='utf-8') as f:
    lines = f.readlines()

for i, line in enumerate(lines, 1):
    line = line.rstrip('\n').rstrip('\r')
    # replace tabs with visual separator for readability
    cells = line.split('\t')
    if len(cells) > 1:
        print(f'[{i}] ' + ' | '.join(cells))
    else:
        print(f'[{i}] {line}')
