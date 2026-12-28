# The list every recipe writes itself into.
#   n      how many takes the game picks from
#   mix    how loud the sound is in the game: its loudest tenth of a second, in dB as the ear hears it
#   send   how much of the room it gets (0 dry, 1 all)
#   pr     who gives way when too much sounds at once (0 first, 3 never)
#   vary   how far the pitch moves from play to play
#   bal    how far mastering moves its balance towards a well-recorded blow (0 none, for tones and air)
#   cap    longest it may last, in seconds (faded over the last third)
#   far    True: loaded after the rest (Wardens, rare events); 'skin': only for those who wear a premium skin
BOOK = {}
def snd(name, n=1, mix=-24, send=0.0, pr=1, vary=0.04, hot=3.0, st=False, far=False, fade=0.03, low=30, q=3, bal=0.0, cap=0, speak=0):
    def put(fn): assert name not in BOOK, name; BOOK[name] = dict(fn=fn, n=n, mix=mix, send=send, pr=pr, vary=vary, hot=hot, st=st, far=far, fade=fade, low=low, q=q, bal=bal, cap=cap, speak=speak); return fn
    return put
